import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const GET = withAuth(async (_request, ctx) => {
  const db = ctx?.db || prisma;

  const [plans, org] = await Promise.all([
    db.plan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
    db.organization.findUnique({
      where: { id: ctx.orgId },
      select: { plan: true },
    }),
  ]);

  return ok({
    currentPlanCode: org?.plan || 'FREE',
    plans,
  });
});