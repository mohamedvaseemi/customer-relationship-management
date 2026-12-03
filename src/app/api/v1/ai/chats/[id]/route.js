import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const DELETE = withAuth(async (_request, ctx, { params }) => {
  const { id } = await params;

  const org = await prisma.organization.findUnique({
    where: { id: ctx.orgId },
    select: { settings: true },
  });

  const settings = org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const existing = Array.isArray(settings.aiChats) ? settings.aiChats : [];
  const remaining = existing.filter((c) => !(c.id === id && c.userId === ctx.userId));

  await prisma.organization.update({
    where: { id: ctx.orgId },
    data: {
      settings: {
        ...settings,
        aiChats: remaining,
      },
    },
  });

  return ok({ deletedId: id });
});