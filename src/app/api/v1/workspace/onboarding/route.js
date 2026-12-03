import { z } from 'zod';
import { cookies } from 'next/headers';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma, getPrismaClient } from '@/db/prisma';
import { onboardingSchema } from '@/modules/workspace/workspace.schema';
import {
  finalizeOnboarding,
  saveOnboardingDraft,
} from '@/modules/workspace/workspace.service';
import { issueEmailOtp, verifyEmailOtp } from '@/server/auth/otp';

const VALID_REGIONS = new Set(['ap', 'eu', 'us']);

// Step 1: Save company details & send Email OTP
export const PATCH = withAuth(
  async (request, ctx) => {
    const rawBody = await request.json();
    const region = VALID_REGIONS.has(rawBody?.region)
      ? rawBody.region
      : ctx.region || 'ap';

    const input = onboardingSchema.parse(rawBody);

    const db =
      ctx.db ||
      (typeof getPrismaClient === 'function' ? getPrismaClient(region) : prisma);

    const organization = await saveOnboardingDraft(ctx.orgId, {
      ...input,
      region,
    });

    const user = await db.user.findUnique({
      where: { id: ctx.userId },
      select: { email: true },
    });

    const targetEmail = user?.email || ctx.user?.email;

    const otp = await issueEmailOtp({
      orgId: ctx.orgId,
      email: targetEmail,
      purpose: 'onboarding',
    });

    const cookieStore = await cookies();
    cookieStore.set('kibon_region', region, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
    });

    return ok({ organization, otp });
  },
  { roles: ['OWNER', 'ADMIN'] }
);

// Step 2: Verify Email OTP & complete onboarding
export const POST = withAuth(
  async (request, ctx) => {
    const rawBody = await request.json();
    const { code } = z
      .object({ code: z.string().trim().length(6, 'Enter the 6-digit OTP') })
      .parse(rawBody);

    await verifyEmailOtp({ orgId: ctx.orgId, purpose: 'onboarding', code });
    const organization = await finalizeOnboarding(ctx.orgId);

    const region = VALID_REGIONS.has(rawBody?.region)
      ? rawBody.region
      : ctx.region || 'ap';

    const cookieStore = await cookies();
    cookieStore.set('kibon_region', region, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
    });

    return ok({ organization });
  },
  { roles: ['OWNER', 'ADMIN'] }
);