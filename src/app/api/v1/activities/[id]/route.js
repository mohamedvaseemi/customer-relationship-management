import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const PATCH = withAuth(async (request, ctx, { params }) => {
  const { id } = await params;
  const { completed } = z.object({ completed: z.boolean() }).parse(await request.json());

  const updated = await prisma.activity.update({
    where: { id, orgId: ctx.orgId },
    data: { completedAt: completed ? new Date() : null },
  });

  return ok(updated);
});

export const DELETE = withAuth(async (_request, ctx, { params }) => {
  const { id } = await params;
  await prisma.activity.delete({ where: { id, orgId: ctx.orgId } });
  return ok({ deletedId: id });
});