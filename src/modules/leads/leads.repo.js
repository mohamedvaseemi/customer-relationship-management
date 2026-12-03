import { prisma } from '@/db/prisma';

const leadSummarySelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  leadSource: true,
  lifecycleStage: true,
  tags: true,
  customFields: true,
  createdAt: true,
  updatedAt: true,
  company: {
    select: { id: true, name: true },
  },
  assignee: {
    select: { id: true, fullName: true, email: true },
  },
};

export async function findManyLeads(orgId, { search, stage, assignedTo, source, page, limit, sortBy, sortOrder }) {
  const where = {
    orgId,
    deletedAt: null,
  };

  if (stage === 'LEADS_ONLY') {
    where.lifecycleStage = { in: ['LEAD', 'QUALIFIED'] };
  } else if (stage !== 'ALL') {
    where.lifecycleStage = stage;
  }

  if (assignedTo) where.assignedTo = assignedTo;
  if (source) where.leadSource = source;

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { company: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const skip = (page - 1) * limit;

  const [items, total] = await prisma.$transaction([
    prisma.contact.findMany({
      where,
      select: leadSummarySelect,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.contact.count({ where }),
  ]);

  return { items, total };
}

export async function findLeadById(orgId, id) {
  return prisma.contact.findFirst({
    where: { id, orgId, deletedAt: null },
    select: {
      ...leadSummarySelect,
      deals: {
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          amount: true,
          currency: true,
          status: true,
          stage: { select: { id: true, name: true } },
        },
      },
      activities: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          type: true,
          subject: true,
          dueAt: true,
          completedAt: true,
          createdAt: true,
        },
      },
    },
  });
}

export async function findActiveLeadByEmail(orgId, email, excludeId = null) {
  if (!email) return null;
  return prisma.contact.findFirst({
    where: {
      orgId,
      email,
      deletedAt: null,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
}

export async function createLeadRecord(orgId, data, db = prisma) {
  return db.contact.create({
    data: { ...data, orgId },
    select: leadSummarySelect,
  });
}

export async function updateLeadRecord(orgId, id, data, db = prisma) {
  return db.contact.update({
    where: { id, orgId },
    data,
    select: leadSummarySelect,
  });
}

export async function softDeleteLeadRecord(orgId, id, db = prisma) {
  return db.contact.update({
    where: { id, orgId },
    data: { deletedAt: new Date() },
    select: { id: true, deletedAt: true },
  });
}

// createLead inside leads.repo.js
export async function createLead(db, data, ctx) {
  return await db.lead.create({
    data: {
      ...data,
      orgId: ctx.orgId,
      businessId: ctx.businessId || null,
      createdById: ctx.userId,
    },
  });
}