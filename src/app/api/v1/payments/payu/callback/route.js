import { NextResponse } from 'next/server';
import { prisma, getPrismaClient } from '@/db/prisma';
import {
  verifyPayUResponseHash,
  verifyPayUTransactionS2S,
} from '@/server/services/payment.service';
import { sendPaymentReceiptEmail } from '@/server/mail/mailer';

async function resolveTransactionAndDb(txnid, udf3Region) {
  const candidateRegions = [
    udf3Region,
    'ap',
    'eu',
    'us',
  ]
    .filter(Boolean)
    .map((r) => String(r).toLowerCase());

  const uniqueRegions = [...new Set(candidateRegions)];

  for (const reg of uniqueRegions) {
    try {
      const client = getPrismaClient(reg);
      const txn = await client.paymentTransaction.findUnique({ where: { txnid } });
      if (txn) return { db: client, txn };
    } catch {
      // Try next region
    }
  }

  const fallbackTxn = await prisma.paymentTransaction.findUnique({ where: { txnid } });
  return { db: prisma, txn: fallbackTxn };
}

export async function POST(request) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://nexa-signature.vercel.app').replace(/\/+$/, '');

  try {
    const formData = await request.formData();
    const payload = Object.fromEntries(formData.entries());
    const txnid = String(payload.txnid || '').trim();

    if (!txnid) {
      return NextResponse.redirect(`${appUrl}/settings/billing?payment=invalid`, 303);
    }

    const { db, txn } = await resolveTransactionAndDb(txnid, payload.udf3);
    if (!txn) {
      return NextResponse.redirect(`${appUrl}/settings/billing?payment=not_found`, 303);
    }

    if (txn.status === 'SUCCESS') {
      return NextResponse.redirect(`${appUrl}/settings/billing?payment=success&txnid=${txnid}`, 303);
    }

    const hashValid = verifyPayUResponseHash(payload);
    const s2s = await verifyPayUTransactionS2S(txnid);

    const expectedAmount = Number(txn.amount);
    const verifiedAmount = Number(s2s.amount ?? payload.amount ?? 0);
    const amountMatches = Math.abs(expectedAmount - verifiedAmount) < 0.01;
    const isSuccess = s2s.ok && s2s.status === 'success' && amountMatches;

    if (!isSuccess) {
      const nextStatus = !hashValid && payload.status === 'success' ? 'TAMPERED' : 'FAILED';
      await db.paymentTransaction.update({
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

    await db.$transaction([
      db.paymentTransaction.update({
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
      db.organization.update({
        where: { id: txn.orgId },
        data: {
          plan: txn.planSlug.toUpperCase(),
        },
      }),
    ]);

    try {
      const user = await db.user.findUnique({
        where: { id: txn.userId },
        select: { email: true, fullName: true, name: true },
      });
      if (user?.email) {
        await sendPaymentReceiptEmail({
          to: user.email,
          name: user.name || user.fullName || 'Customer',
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