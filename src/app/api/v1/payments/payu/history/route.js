import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const GET = withAuth(async (_request, ctx) => {
  const db = ctx?.db || prisma;
  const orgId = ctx?.orgId;

  if (!db.paymentTransaction?.findMany) {
    return ok({ transactions: [] });
  }

  try {
    const transactions = await db.paymentTransaction.findMany({
      where: { orgId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        txnid: true,
        planName: true,
        planSlug: true,
        amount: true,
        currency: true,
        status: true,
        mihpayid: true,
        paymentMode: true,
        createdAt: true,
      },
    });

    return ok({ transactions });
  } catch (err) {
    if (err?.code === 'P2021') {
      return ok({ transactions: [] });
    }
    throw err;
  }
});