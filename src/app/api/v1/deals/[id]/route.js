import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

const patchDealSchema = z.object({
  stageId: z.string().uuid().optional(),
  status: z.enum(['OPEN', 'WON', 'LOST']).optional(),
  amount: z.coerce.number().min(0).optional(),
});

export const PATCH = withAuth(async (request, ctx, { params }) => {
  const { id } = await params;
  const input = patchDealSchema.parse(await request.json());

  const updated = await prisma.deal.update({
    where: { id, orgId: ctx.orgId },
    data: input,
  });

  return ok(updated);
});