import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const GET = withAuth(async (_request, ctx, { params }) => {
  const { id } = await params;

  const messages = await prisma.chatMessage.findMany({
    where: { orgId: ctx.orgId, channelId: id },
    orderBy: { createdAt: 'asc' },
    take: 100,
    include: {
      sender: { select: { id: true, fullName: true } },
    },
  });

  return ok(messages);
});

export const POST = withAuth(async (request, ctx, { params }) => {
  const { id } = await params;
  const { content } = z
    .object({ content: z.string().trim().min(1).max(2000) })
    .parse(await request.json());

  const message = await prisma.chatMessage.create({
    data: {
      orgId: ctx.orgId,
      channelId: id,
      senderId: ctx.userId,
      content,
    },
    include: {
      sender: { select: { id: true, fullName: true } },
    },
  });

  return created(message);
});