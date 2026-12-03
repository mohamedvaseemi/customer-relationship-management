import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

const updateOrgSchema = z.object({
  name: z.string().trim().min(2).max(150),
  officialUrl: z.string().trim().url().or(z.literal('')).optional(),
  companySize: z.string().trim().max(40).optional(),
});

export const GET = withAuth(async (_request, ctx) => {
  const [org, members] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: ctx.orgId },
      select: { id: true, name: true, slug: true, plan: true, settings: true },
    }),
    prisma.orgMember.findMany({
      where: { orgId: ctx.orgId },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    }),
  ]);

  return ok({ organization: org, members });
});

export const PATCH = withAuth(
  async (request, ctx) => {
    const input = updateOrgSchema.parse(await request.json());

    const org = await prisma.organization.findUnique({
      where: { id: ctx.orgId },
      select: { settings: true },
    });

    const settings = org?.settings && typeof org.settings === 'object' ? org.settings : {};

    const updated = await prisma.organization.update({
      where: { id: ctx.orgId },
      data: {
        name: input.name,
        settings: {
          ...settings,
          officialUrl: input.officialUrl || null,
          companySize: input.companySize || settings.companySize || '1-10',
        },
      },
      select: { id: true, name: true, slug: true, plan: true, settings: true },
    });

    return ok(updated);
  },
  { roles: ['OWNER', 'ADMIN'] }
);