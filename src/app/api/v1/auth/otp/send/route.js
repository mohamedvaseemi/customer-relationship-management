import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';
import { issueEmailOtp } from '@/server/auth/otp';
import { sendOtpEmail } from '@/server/mail/mailer';

const sendOtpSchema = z.object({
  purpose: z
    .enum(['custom_connector', 'email_verification', 'password_reset'])
    .default('custom_connector'),
});

export const POST = withAuth(async (request, ctx) => {
  const userId = ctx?.userId || ctx?.user?.id || ctx?.session?.userId;
  const orgId = ctx?.orgId || ctx?.user?.orgId || ctx?.session?.orgId;
  const { purpose } = sendOtpSchema.parse(await request.json());

  let email = ctx?.user?.email;
  let name = ctx?.user?.name || ctx?.user?.fullName;

  if (!email && userId) {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fullName: true },
    });
    email = dbUser?.email;
    name = name || dbUser?.fullName;
  }

  if (!email) {
    throw new AppError('Authenticated user has no email address on file', 400);
  }

  const result = await issueEmailOtp({
    orgId,
    email,
    name,
    purpose,
    sendEmail: (code) =>
      sendOtpEmail({
        to: email,
        name,
        code,
        purpose,
      }),
  });

  return ok({
    sentTo: result.sentTo,
    expiresAt: result.expiresAt,
  });
});