import crypto from 'node:crypto';
import { prisma } from '@/db/prisma';
import { hashPassword, verifyPassword } from '@/server/auth/password';
import { ConflictError, UnauthorizedError } from '@/server/http/errors';

const DEFAULT_PIPELINE_STAGES = [
  { name: 'New Lead', position: 1, winProbability: 10 },
  { name: 'Qualified', position: 2, winProbability: 30 },
  { name: 'Proposal Sent', position: 3, winProbability: 60 },
  { name: 'Negotiation', position: 4, winProbability: 85 },
  { name: 'Won', position: 5, winProbability: 100 },
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function generateUniqueSlug(tx, orgName) {
  const base = slugify(orgName) || 'workspace';
  const existing = await tx.organization.findUnique({
    where: { slug: base },
    select: { id: true },
  });

  if (!existing) return base;
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
}

export async function registerUser({ fullName, email, password, organizationName }) {
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await hashPassword(password);

  const result = await prisma.$transaction(async (tx) => {
    const slug = await generateUniqueSlug(tx, organizationName);

    const organization = await tx.organization.create({
      data: {
        name: organizationName,
        slug,
        plan: 'FREE',
      },
      select: { id: true, name: true, slug: true, plan: true },
    });

    const user = await tx.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        lastLoginAt: new Date(),
      },
      select: { id: true, fullName: true, email: true },
    });

    const membership = await tx.orgMember.create({
      data: {
        orgId: organization.id,
        userId: user.id,
        role: 'OWNER',
      },
      select: { role: true },
    });

    // Bootstrap default sales pipeline + stages
    const pipeline = await tx.pipeline.create({
      data: {
        orgId: organization.id,
        name: 'Sales Pipeline',
        isDefault: true,
      },
      select: { id: true },
    });

    await tx.pipelineStage.createMany({
      data: DEFAULT_PIPELINE_STAGES.map((stage) => ({
        orgId: organization.id,
        pipelineId: pipeline.id,
        ...stage,
      })),
    });

    // Bootstrap default #general chat channel
    const channel = await tx.chatChannel.create({
      data: {
        orgId: organization.id,
        name: 'general',
        type: 'PUBLIC',
        createdBy: user.id,
      },
      select: { id: true },
    });

    await tx.chatChannelMember.create({
      data: {
        orgId: organization.id,
        channelId: channel.id,
        userId: user.id,
      },
    });

    return {
      user,
      organization,
      role: membership.role,
    };
  });

  return result;
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      fullName: true,
      email: true,
      passwordHash: true,
      isActive: true,
      memberships: {
        orderBy: { joinedAt: 'asc' },
        take: 1,
        select: {
          role: true,
          organization: {
            select: { id: true, name: true, slug: true, plan: true },
          },
        },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (!user.passwordHash) {
    throw new UnauthorizedError('This account uses Google Sign-In. Please continue with Google.');
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const primaryMembership = user.memberships[0];
  if (!primaryMembership) {
    throw new UnauthorizedError('No active workspace found for this account');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return {
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
    },
    organization: primaryMembership.organization,
    role: primaryMembership.role,
  };
}

export async function getCurrentSessionProfile({ userId, orgId }) {
  const membership = await prisma.orgMember.findUnique({
    where: {
      orgId_userId: { orgId, userId },
    },
    select: {
      role: true,
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          lastLoginAt: true,
        },
      },
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
          plan: true,
          settings: true,
        },
      },
    },
  });

  if (!membership) {
    throw new UnauthorizedError('Session is no longer valid');
  }

  return {
    user: membership.user,
    organization: membership.organization,
    role: membership.role,
  };
}

export async function authenticateWithGoogle({ googleId, email, fullName, avatarUrl }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ googleId }, { email: normalizedEmail }] },
    select: {
      id: true,
      fullName: true,
      email: true,
      googleId: true,
      isActive: true,
      memberships: {
        orderBy: { joinedAt: 'asc' },
        take: 1,
        select: {
          role: true,
          organization: {
            select: { id: true, name: true, slug: true, plan: true, settings: true },
          },
        },
      },
    },
  });

  if (existingUser) {
    if (!existingUser.isActive) {
      throw new UnauthorizedError('Your account has been deactivated');
    }

    await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        googleId: existingUser.googleId || googleId,
        avatarUrl: avatarUrl || undefined,
        lastLoginAt: new Date(),
      },
    });

    const primaryMembership = existingUser.memberships[0];
    if (!primaryMembership) {
      throw new UnauthorizedError('No active workspace found for this account');
    }

    const needsOnboarding =
      primaryMembership.organization.settings?.onboardingCompleted === false;

    return {
      user: { id: existingUser.id, fullName: existingUser.fullName, email: existingUser.email },
      organization: primaryMembership.organization,
      role: primaryMembership.role,
      needsOnboarding,
    };
  }

  // Brand-new Google user -> create workspace flagged for onboarding
  return prisma.$transaction(async (tx) => {
    const firstName = fullName.split(' ')[0] || 'My';
    const orgName = `${firstName}'s Workspace`;
    const slug = await generateUniqueSlug(tx, orgName);

    const organization = await tx.organization.create({
      data: {
        name: orgName,
        slug,
        plan: 'FREE',
        settings: {
          onboardingCompleted: false,
        },
      },
      select: { id: true, name: true, slug: true, plan: true, settings: true },
    });

    const user = await tx.user.create({
      data: {
        fullName,
        email: normalizedEmail,
        googleId,
        avatarUrl,
        lastLoginAt: new Date(),
      },
      select: { id: true, fullName: true, email: true },
    });

    const membership = await tx.orgMember.create({
      data: { orgId: organization.id, userId: user.id, role: 'OWNER' },
      select: { role: true },
    });

    const pipeline = await tx.pipeline.create({
      data: { orgId: organization.id, name: 'Sales Pipeline', isDefault: true },
      select: { id: true },
    });

    await tx.pipelineStage.createMany({
      data: DEFAULT_PIPELINE_STAGES.map((stage) => ({
        orgId: organization.id,
        pipelineId: pipeline.id,
        ...stage,
      })),
    });

    const channel = await tx.chatChannel.create({
      data: { orgId: organization.id, name: 'general', type: 'PUBLIC', createdBy: user.id },
      select: { id: true },
    });

    await tx.chatChannelMember.create({
      data: { orgId: organization.id, channelId: channel.id, userId: user.id },
    });

    return {
      user,
      organization,
      role: membership.role,
      needsOnboarding: true,
    };
  });
}