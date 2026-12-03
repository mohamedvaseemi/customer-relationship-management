import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';

const createDealSchema = z.object({
  title: z.string().trim().min(2).max(200),
  amount: z.coerce.number().min(0).default(0),
  stageId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
});

export const GET = withAuth(async (_request, ctx) => {
  const [pipeline, deals] = await Promise.all([
    prisma.pipeline.findFirst({
      where: { orgId: ctx.orgId, isDefault: true },
      include: { stages: { orderBy: { position: 'asc' } } },
    }),
    prisma.deal.findMany({
      where: { orgId: ctx.orgId, businessId: ctx.businessId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
  ]);

  return ok({
    pipelineId: pipeline?.id || null,
    stages: pipeline?.stages || [],
    deals,
  });
});

export const POST = withAuth(async (request, ctx) => {
  const input = createDealSchema.parse(await request.json());

  const pipeline = await prisma.pipeline.findFirst({
    where: { orgId: ctx.orgId, isDefault: true },
    include: { stages: { orderBy: { position: 'asc' } } },
  });

  if (!pipeline || pipeline.stages.length === 0) {
    throw new AppError('Default pipeline not found', 400);
  }

  const targetStageId = input.stageId || pipeline.stages[0].id;

  const deal = await prisma.deal.create({
    data: {
      orgId: ctx.orgId,
      businessId: ctx.businessId,
      pipelineId: pipeline.id,
      stageId: targetStageId,
      title: input.title,
      amount: input.amount,
      companyId: input.companyId || null,
      contactId: input.contactId || null,
      assignedTo: ctx.userId,
    },
  });

  return created(deal);
});