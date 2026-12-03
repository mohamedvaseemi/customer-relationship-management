import crypto from 'node:crypto';
import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';

const createAppSchema = z.object({
  platform: z.enum(['ecommerce', 'saas_app', 'mobile_app', 'website', 'erp_internal']),
  name: z.string().trim().min(2, 'Business / App name is required').max(150),
  webhookUrl: z
    .string()
    .trim()
    .url('Enter a valid webhook URL')
    .or(z.literal(''))
    .optional(),
});

async function getOrgPlanLimit(planCode) {
  const code = planCode || 'FREE';
  const dbPlan = await prisma.plan.findUnique({
    where: { code },
    select: { name: true, maxBusinesses: true },
  });

  if (dbPlan) {
    return {
      planCode: code,
      planName: dbPlan.name,
      maxBusinesses: dbPlan.maxBusinesses,
    };
  }

  // Fallback if plans table hasn't been seeded yet
  return {
    planCode: code,
    planName: code === 'PRO' ? 'Pro' : 'Free',
    maxBusinesses: code === 'PRO' ? 3 : 1,
  };
}

export const GET = withAuth(async (_request, ctx) => {
  const [org, apps] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: ctx.orgId },
      select: { plan: true, settings: true },
    }),
    prisma.business.findMany({
      where: { orgId: ctx.orgId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        platform: true,
        webhookUrl: true,
        apiKey: true,
        webhookSecret: true,
        isPrimary: true,
        createdAt: true,
      },
    }),
  ]);

  const settings = org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const planInfo = await getOrgPlanLimit(org?.plan);

  return ok({
    verified: Boolean(settings.customConnectorVerifiedAt),
    plan: planInfo.planCode,
    planName: planInfo.planName,
    maxBusinesses: planInfo.maxBusinesses,
    apps,
  });
});

export const POST = withAuth(async (request, ctx) => {
  const input = createAppSchema.parse(await request.json());

  const [org, currentBusinessCount] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: ctx.orgId },
      select: { plan: true, settings: true },
    }),
    prisma.business.count({
      where: { orgId: ctx.orgId },
    }),
  ]);

  const settings = org?.settings && typeof org.settings === 'object' ? org.settings : {};

  if (!settings.customConnectorVerifiedAt) {
    throw new AppError('Email OTP verification required before connecting an app.', 403);
  }

  // Check business count against the plan in DB (API keys remain unlimited)
  const planInfo = await getOrgPlanLimit(org?.plan);
  if (currentBusinessCount >= planInfo.maxBusinesses) {
    throw new AppError(
      `Your ${planInfo.planName} plan allows up to ${planInfo.maxBusinesses} business${
        planInfo.maxBusinesses > 1 ? 'es' : ''
      }. Upgrade your plan to connect more businesses.`,
      403
    );
  }

  const business = await prisma.business.create({
    data: {
      orgId: ctx.orgId,
      name: input.name,
      platform: input.platform,
      webhookUrl: input.webhookUrl || null,
      apiKey: `nxa_live_${crypto.randomBytes(18).toString('hex')}`,
      webhookSecret: `whsec_${crypto.randomBytes(16).toString('hex')}`,
      isPrimary: false,
    },
    select: {
      id: true,
      name: true,
      platform: true,
      webhookUrl: true,
      apiKey: true,
      webhookSecret: true,
      isPrimary: true,
      createdAt: true,
    },
  });

  return created(business);
});