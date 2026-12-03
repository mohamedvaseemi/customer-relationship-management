import { prisma } from '@/db/prisma';
import { clearSessionCookie, getSession } from '@/server/auth/session';
import { ok } from '@/server/http/apiResponse';
import { NextResponse } from 'next/server';

export async function GET() {
  const session = await getSession();

  if (!session?.userId || !session?.orgId) {
    await clearSessionCookie();
    return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
  }

  const membership = await prisma.orgMember.findFirst({
    where: { userId: session.userId, orgId: session.orgId },
    select: {
      role: true,
      user: { select: { id: true, fullName: true, email: true, avatarUrl: true, isActive: true } },
      organization: { select: { id: true, name: true, slug: true, plan: true, settings: true } },
    },
  });

  // DB-la user or org delete aayirundha stale cookie clear pannidum
  if (!membership || !membership.user?.isActive) {
    await clearSessionCookie();
    return NextResponse.json({ error: { message: 'Session expired' } }, { status: 401 });
  }

  return ok({
    user: membership.user,
    organization: membership.organization,
    role: membership.role,
  });
}