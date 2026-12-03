import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

const createAccountSchema = z.object({
  name: z.string().trim().min(2, 'Account name is required').max(150),
  website: z.string().trim().url('Invalid URL').or(z.literal('')).optional(),
  industry: z.string().trim().max(100).optional(),
  size: z.string().trim().max(50).optional(),
});

export const GET = withAuth(async (request, ctx) => {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim();

  const accounts = await prisma.company.findMany({
    where: {
      orgId: ctx.orgId,
      businessId: ctx.businessId,
      deletedAt: null,
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { contacts: true, deals: true } },
    },
  });

  return ok(accounts);
});

export const POST = withAuth(async (request, ctx) => {
  const input = createAccountSchema.parse(await request.json());

  const account = await prisma.company.create({
    data: {
      orgId: ctx.orgId,
      businessId: ctx.businessId,
      ownerId: ctx.userId,
      name: input.name,
      website: input.website || null,
      industry: input.industry || null,
      size: input.size || null,
    },
  });

  return created(account);
});