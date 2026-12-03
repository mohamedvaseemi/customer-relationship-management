import crypto from 'node:crypto';
import { prisma } from '@/db/prisma';

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function saveOnboardingDraft(orgId, input) {
  const existingOrg = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { id: true, slug: true, settings: true },
  });

  const baseSlug = slugify(input.organizationName) || 'workspace';
  let nextSlug = baseSlug;

  if (baseSlug !== existingOrg?.slug) {
    const taken = await prisma.organization.findFirst({
      where: { slug: baseSlug, id: { not: orgId } },
      select: { id: true },
    });
    if (taken) {
      nextSlug = `${baseSlug}-${crypto.randomBytes(3).toString('hex')}`;
    }
  }

  const currentSettings =
    existingOrg?.settings && typeof existingOrg.settings === 'object'
      ? existingOrg.settings
      : {};

  const [countryCode, dialCode] = input.phoneRegion.split(':');

  return prisma.organization.update({
    where: { id: orgId },
    data: {
      name: input.organizationName,
      slug: nextSlug,
      settings: {
        ...currentSettings,
        officialUrl: input.officialUrl || null,
        companySize: input.companySize,
        country: countryCode || 'IN',
        phoneDialCode: dialCode || '+91',
        phoneNumber: input.phoneNumber,
      },
    },
    select: { id: true, name: true, slug: true, plan: true, settings: true },
  });
}

export async function finalizeOnboarding(orgId) {
  const existingOrg = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { settings: true },
  });

  const currentSettings =
    existingOrg?.settings && typeof existingOrg.settings === 'object'
      ? existingOrg.settings
      : {};

  return prisma.organization.update({
    where: { id: orgId },
    data: {
      settings: {
        ...currentSettings,
        onboardingCompleted: true,
        welcomeSeen: false,
      },
    },
    select: { id: true, name: true, slug: true, plan: true, settings: true },
  });
}