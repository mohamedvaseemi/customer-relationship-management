import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { verifyEmailOtp } from '@/server/auth/otp';

const verifyOtpSchema = z.object({
  purpose: z.enum(['onboarding', 'custom_connector']),
  code: z.string().trim().length(6, 'Enter the 6-digit OTP'),
});

export const POST = withAuth(async (request, ctx) => {
  const { purpose, code } = verifyOtpSchema.parse(await request.json());
  const result = await verifyEmailOtp({ orgId: ctx.orgId, purpose, code });
  return ok(result);
});