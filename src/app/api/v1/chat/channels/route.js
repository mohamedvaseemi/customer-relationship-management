import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const GET = withAuth(async (_request, ctx) => {
  const channels = await prisma.chatChannel.findMany({
    where: { orgId: ctx.orgId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, type: true },
  });
  return ok(channels);
});

export const POST = withAuth(async (request, ctx) => {
  const { name } = z
    .object({ name: z.string().trim().min(2).max(50) })
    .parse(await request.json());

  const slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, '-');

  const channel = await prisma.chatChannel.create({
    data: {
      orgId: ctx.orgId,
      name: slug,
      type: 'PUBLIC',
      createdBy: ctx.userId,
    },
    select: { id: true, name: true, type: true },
  });

  await prisma.chatChannelMember.create({
    data: { orgId: ctx.orgId, channelId: channel.id, userId: ctx.userId },
  });

  return created(channel);
});