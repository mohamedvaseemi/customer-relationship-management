import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';
import {
  buildPayUCheckoutPayload,
  generatePayUTxnId,
} from '@/server/services/payment.service';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const initiateSchema = z.object({
  planSlug: z.string().trim().min(1),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,15}$/).optional(),
});

const PLAN_CATALOG = {
  pro: { id: 'pro', name: 'Nexa Signature Pro Plan', priceInr: 1499 },
  starter: { id: 'starter', name: 'Nexa Signature Starter Plan', priceInr: 499 },
};

export const POST = withAuth(async (request, ctx) => {
  const db = ctx?.db || prisma;
  const region = ctx?.region || 'ap';
  const userId = ctx?.user?.id || ctx?.userId || ctx?.session?.userId;
  const orgId = ctx?.orgId || ctx?.user?.orgId || ctx?.session?.orgId;

  if (!userId) {
    throw new AppError('Unauthorized: missing user context', 401);
  }

  let currentUser = ctx?.user || null;
  if (!currentUser?.email || !currentUser?.name) {
    const dbUser = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fullName: true },
    });
    currentUser = {
      id: userId,
      email: currentUser?.email || dbUser?.email || '',
      name: currentUser?.name || currentUser?.fullName || dbUser?.fullName || 'Customer',
    };
  }

  const { planSlug, phone } = initiateSchema.parse(await request.json());
  const normalizedKey = planSlug.toLowerCase();

  let dbPlan = null;
  if (db.plan?.findFirst) {
    if (UUID_REGEX.test(planSlug)) {
      dbPlan = await db.plan.findFirst({
        where: { id: planSlug },
      });
    } else {
      dbPlan = await db.plan.findFirst({
        where: { name: { equals: planSlug, mode: 'insensitive' } },
      });
    }
  }

  const fallbackPlan = PLAN_CATALOG[normalizedKey] || null;
  const resolvedName = dbPlan?.name || fallbackPlan?.name;
  const resolvedAmount = Number(
    dbPlan?.price ?? dbPlan?.amount ?? fallbackPlan?.priceInr ?? 0
  );

  if (!resolvedName || Number.isNaN(resolvedAmount) || resolvedAmount <= 0) {
    throw new AppError('Invalid or free plan selected for payment', 400);
  }

  if (!db.paymentTransaction?.create) {
    throw new AppError(
      'PaymentTransaction model not generated yet. Run Prisma migration/client generation.',
      500
    );
  }

  const txnid = generatePayUTxnId();
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://nexa-signature.vercel.app').replace(/\/+$/, '');
  const callbackUrl = `${appUrl}/api/v1/payments/payu/callback`;

  await db.paymentTransaction.create({
    data: {
      txnid,
      orgId,
      userId,
      planSlug: dbPlan?.id || normalizedKey,
      planName: resolvedName,
      amount: resolvedAmount.toFixed(2),
      currency: 'INR',
      provider: 'payu',
      status: 'PENDING',
    },
  });

  const checkout = buildPayUCheckoutPayload({
    txnid,
    amount: resolvedAmount,
    productinfo: `Nexa Signature - ${resolvedName}`,
    firstname: (currentUser.name || 'Customer')
      .split(' ')[0]
      .replace(/[^a-zA-Z0-9 ]/g, ''),
    email: currentUser.email,
    phone: phone || '9999999999',
    udf1: orgId,
    udf2: dbPlan?.id || normalizedKey,
    udf3: region,
    surl: callbackUrl,
    furl: callbackUrl,
  });

  return ok({ txnid, ...checkout });
});