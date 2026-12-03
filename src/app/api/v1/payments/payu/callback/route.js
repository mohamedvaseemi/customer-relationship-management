import { NextResponse } from 'next/server';
import { prisma } from '@/db/prisma';
import {
  verifyPayUResponseHash,
  verifyPayUTransactionS2S,
} from '@/server/services/payment.service';
import { sendPaymentReceiptEmail } from '@/server/mail/mailer';

export async function POST(request) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');

  try {
    const formData = await request.formData();
    const payload = Object.fromEntries(formData.entries());
    const txnid = String(payload.txnid || '').trim();

    if (!txnid) {
      return NextResponse.redirect(`${appUrl}/settings/billing?payment=invalid`, 303);
    }

    const txn = await prisma.paymentTransaction.findUnique({ where: { txnid } });
    if (!txn) {
      return NextResponse.redirect(`${appUrl}/settings/billing?payment=not_found`, 303);
    }

    // Idempotency: if already finalized as SUCCESS, redirect immediately
    if (txn.status === 'SUCCESS') {
      return NextResponse.redirect(`${appUrl}/settings/billing?payment=success&txnid=${txnid}`, 303);
    }

    const hashValid = verifyPayUResponseHash(payload);
    // Always reconcile with PayU server-to-server verify_payment API
    const s2s = await verifyPayUTransactionS2S(txnid);

    const expectedAmount = Number(txn.amount);
    const verifiedAmount = Number(s2s.amount ?? payload.amount ?? 0);
    const amountMatches = Math.abs(expectedAmount - verifiedAmount) < 0.01;
    const isSuccess = s2s.ok && s2s.status === 'success' && amountMatches;

    if (!isSuccess) {
      const nextStatus = !hashValid && payload.status === 'success' ? 'TAMPERED' : 'FAILED';
      await prisma.paymentTransaction.update({
        where: { txnid },
        data: {
          status: nextStatus,
          mihpayid: s2s.mihpayid || String(payload.mihpayid || '') || null,
          paymentMode: s2s.mode || String(payload.mode || '') || null,
          errorMessage: s2s.errorMessage || String(payload.error_Message || 'Payment failed'),
          rawResponse: payload,
        },
      });

      return NextResponse.redirect(
        `${appUrl}/settings/billing?payment=failed&txnid=${encodeURIComponent(txnid)}`,
        303
      );
    }

    // Mark transaction SUCCESS and upgrade organization plan atomically
    await prisma.$transaction([
      prisma.paymentTransaction.update({
        where: { txnid },
        data: {
          status: 'SUCCESS',
          mihpayid: s2s.mihpayid || String(payload.mihpayid || '') || null,
          paymentMode: s2s.mode || String(payload.mode || '') || null,
          bankRefNum: s2s.bankRefNum || String(payload.bank_ref_num || '') || null,
          errorMessage: null,
          rawResponse: payload,
        },
      }),
      // Verify the plan column name in prisma/schema/tenants.prisma (e.g. plan / planSlug / subscriptionTier)
      prisma.organization.update({
        where: { id: txn.orgId },
        data: {
          plan: txn.planSlug.toUpperCase(),
        },
      }),
    ]);

    // Send receipt email (non-blocking if SMTP has a transient glitch)
    try {
      const user = await prisma.user.findUnique({
        where: { id: txn.userId },
        select: { email: true, name: true },
      });
      if (user?.email) {
        await sendPaymentReceiptEmail({
          to: user.email,
          name: user.name,
          planName: txn.planName,
          amount: txn.amount,
          txnid: txn.txnid,
          mihpayid: s2s.mihpayid || payload.mihpayid,
          paidAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        });
      }
    } catch (mailErr) {
      console.error('[PayU Receipt Email Failed]', mailErr?.message);
    }

    return NextResponse.redirect(
      `${appUrl}/settings/billing?payment=success&txnid=${encodeURIComponent(txnid)}`,
      303
    );
  } catch (err) {
    console.error('[PayU Callback Error]', err?.message);
    return NextResponse.redirect(`${appUrl}/settings/billing?payment=error`, 303);
  }
}