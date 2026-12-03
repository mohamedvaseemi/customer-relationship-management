import crypto from 'node:crypto';
import { prisma } from '@/db/prisma';
import { AppError } from '@/server/http/errors';
import { sendOtpEmail } from '@/server/mail/mailer';

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

function hashOtp(code) {
  return crypto.createHash('sha256').update(String(code).trim()).digest('hex');
}

function safeHashMatch(expectedHex, actualHex) {
  if (!expectedHex || !actualHex || expectedHex.length !== actualHex.length) {
    return false;
  }
  return crypto.timingSafeEqual(
    Buffer.from(expectedHex, 'hex'),
    Buffer.from(actualHex, 'hex')
  );
}

export async function issueEmailOtp({ orgId, email, name, purpose, sendEmail }) {
  if (!orgId) {
    throw new AppError('Organization context is required for OTP', 400);
  }
  if (!email) {
    throw new AppError('Email address is required to send OTP', 400);
  }

  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { settings: true },
  });

  const currentSettings =
    org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const pendingOtps =
    currentSettings.pendingOtps && typeof currentSettings.pendingOtps === 'object'
      ? currentSettings.pendingOtps
      : {};

  await prisma.organization.update({
    where: { id: orgId },
    data: {
      settings: {
        ...currentSettings,
        pendingOtps: {
          ...pendingOtps,
          [purpose]: {
            email,
            hash: hashOtp(code),
            expiresAt,
          },
        },
      },
    },
  });

  if (typeof sendEmail === 'function') {
    await sendEmail(code);
  } else {
    await sendOtpEmail({ to: email, name, code, purpose });
  }

  return {
    sentTo: email,
    expiresAt,
  };
}

export async function verifyEmailOtp({ orgId, purpose, code }) {
  if (!orgId) {
    throw new AppError('Organization context is required for OTP verification', 400);
  }

  const cleanCode = String(code ?? '').trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    throw new AppError('Invalid 6-digit OTP code', 400);
  }

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { settings: true },
  });

  const currentSettings =
    org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const pendingOtps =
    currentSettings.pendingOtps && typeof currentSettings.pendingOtps === 'object'
      ? currentSettings.pendingOtps
      : {};
  const record = pendingOtps[purpose];

  if (!record) {
    throw new AppError('No pending OTP found for this request', 400);
  }

  if (!record.expiresAt || new Date(record.expiresAt).getTime() <= Date.now()) {
    const nextPending = { ...pendingOtps };
    delete nextPending[purpose];
    await prisma.organization.update({
      where: { id: orgId },
      data: {
        settings: {
          ...currentSettings,
          pendingOtps: nextPending,
        },
      },
    });
    throw new AppError('OTP has expired. Request a new code.', 400);
  }

  if (!safeHashMatch(record.hash, hashOtp(cleanCode))) {
    throw new AppError('Invalid OTP code', 400);
  }

  const nextPending = { ...pendingOtps };
  delete nextPending[purpose];

  await prisma.organization.update({
    where: { id: orgId },
    data: {
      settings: {
        ...currentSettings,
        pendingOtps: nextPending,
      },
    },
  });

  return {
    verified: true,
    email: record.email,
    purpose,
  };
}