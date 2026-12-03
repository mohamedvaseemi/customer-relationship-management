import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const GET = withAuth(async (_request, { orgId }) => {
  if (!prisma.paymentTransaction?.findMany) {
    return ok({ transactions: [] });
  }

  try {
    const transactions = await prisma.paymentTransaction.findMany({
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
    // P2021 = table does not exist yet in DB
    if (err?.code === 'P2021') {
      return ok({ transactions: [] });
    }
    throw err;
  }
});