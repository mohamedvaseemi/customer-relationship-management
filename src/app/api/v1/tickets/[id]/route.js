import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const PATCH = withAuth(async (request, ctx, { params }) => {
  const { id } = await params;
  const input = z
    .object({
      status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).optional(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    })
    .parse(await request.json());

  const updated = await prisma.ticket.update({
    where: { id, orgId: ctx.orgId },
    data: input,
  });

  return ok(updated);
});