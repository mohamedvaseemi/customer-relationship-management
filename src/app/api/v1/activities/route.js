import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

const createActivitySchema = z.object({
  type: z.enum(['CALL', 'EMAIL', 'MEETING', 'TASK', 'NOTE']).default('TASK'),
  subject: z.string().trim().min(2, 'Subject is required').max(200),
  description: z.string().trim().max(2000).optional().default(''),
  dueAt: z.string().optional().nullable(),
});

export const GET = withAuth(async (request, ctx) => {
  const { searchParams } = new URL(request.url);
  const filter = searchParams.get('filter') || 'open';

  const activities = await prisma.activity.findMany({
    where: {
      orgId: ctx.orgId,
      ...(filter === 'open' ? { completedAt: null } : {}),
      ...(filter === 'completed' ? { completedAt: { not: null } } : {}),
    },
    orderBy: [{ completedAt: 'asc' }, { dueAt: 'asc' }, { createdAt: 'desc' }],
    take: 100,
  });

  return ok(activities);
});

export const POST = withAuth(async (request, ctx) => {
  const input = createActivitySchema.parse(await request.json());

  const activity = await prisma.activity.create({
    data: {
      orgId: ctx.orgId,
      type: input.type,
      subject: input.subject,
      description: input.description || null,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
      createdBy: ctx.userId,
    },
  });

  return created(activity);
});