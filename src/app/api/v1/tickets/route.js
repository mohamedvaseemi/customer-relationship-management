import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

const createTicketSchema = z.object({
  subject: z.string().trim().min(2).max(200),
  description: z.string().trim().max(3000).optional().default(''),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
});

export const GET = withAuth(async (request, ctx) => {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');

  const tickets = await prisma.ticket.findMany({
    where: {
      orgId: ctx.orgId,
      ...(status && status !== 'ALL' ? { status } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return ok(tickets);
});

export const POST = withAuth(async (request, ctx) => {
  const input = createTicketSchema.parse(await request.json());

  const ticket = await prisma.ticket.create({
    data: {
      orgId: ctx.orgId,
      subject: input.subject,
      description: input.description || null,
      priority: input.priority,
      status: 'OPEN',
      assignedTo: ctx.userId,
    },
  });

  return created(ticket);
});