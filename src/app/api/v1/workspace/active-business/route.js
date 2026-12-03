import { cookies } from 'next/headers';
import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';

const COOKIE_NAME = 'nexa_business_id';

export const GET = withAuth(async () => {
  const cookieStore = await cookies();
  const activeBusinessId = cookieStore.get(COOKIE_NAME)?.value || 'default';
  return ok({ activeBusinessId });
});

export const POST = withAuth(async (request) => {
  const { businessId } = z
    .object({ businessId: z.string().min(1).max(64) })
    .parse(await request.json());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, businessId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  return ok({ activeBusinessId: businessId });
});