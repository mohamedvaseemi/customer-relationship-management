import { prisma } from '@/db/prisma';
import { recordAuditLog } from '@/server/services/audit.service';
import { BadRequestError, ConflictError, NotFoundError } from '@/server/http/errors';
import {
  createLeadRecord,
  findActiveLeadByEmail,
  findLeadById,
  findManyLeads,
  softDeleteLeadRecord,
  updateLeadRecord,
} from './leads.repo';

async function verifyTenantReferences(orgId, { companyId, assignedTo }) {
  if (companyId) {
    const company = await prisma.company.findFirst({
      where: { id: companyId, orgId, deletedAt: null },
      select: { id: true },
    });
    if (!company) throw new BadRequestError('Selected company does not exist in this workspace');
  }

  if (assignedTo) {
    const member = await prisma.orgMember.findUnique({
      where: { orgId_userId: { orgId, userId: assignedTo } },
      select: { id: true },
    });
    if (!member) throw new BadRequestError('Assigned user is not a member of this workspace');
  }
}

export async function listLeads(orgId, query) {
  const { items, total } = await findManyLeads(orgId, query);

  return {
    items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getLead(orgId, id) {
  const lead = await findLeadById(orgId, id);
  if (!lead) throw new NotFoundError('Lead');

  const notes = await prisma.note.findMany({
    where: { orgId, entityType: 'CONTACT', entityId: id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      body: true,
      createdAt: true,
      creator: { select: { id: true, fullName: true } },
    },
  });

  return { ...lead, notes };
}

export async function createLead(ctx, input) {
  if (input.email) {
    const duplicate = await findActiveLeadByEmail(ctx.orgId, input.email);
    if (duplicate) {
      throw new ConflictError('A contact with this email already exists in your workspace');
    }
  }

  await verifyTenantReferences(ctx.orgId, input);

  return prisma.$transaction(async (tx) => {
    const lead = await createLeadRecord(ctx.orgId, input, tx);

    await recordAuditLog(
      {
        orgId: ctx.orgId,
        actorId: ctx.userId,
        action: 'LEAD_CREATED',
        entityType: 'CONTACT',
        entityId: lead.id,
        newData: lead,
      },
      tx
    );

    return lead;
  });
}

export async function updateLead(ctx, id, input) {
  const existing = await findLeadById(ctx.orgId, id);
  if (!existing) throw new NotFoundError('Lead');

  if (input.email && input.email !== existing.email) {
    const duplicate = await findActiveLeadByEmail(ctx.orgId, input.email, id);
    if (duplicate) {
      throw new ConflictError('Another contact with this email already exists');
    }
  }

  await verifyTenantReferences(ctx.orgId, input);

  return prisma.$transaction(async (tx) => {
    const updated = await updateLeadRecord(ctx.orgId, id, input, tx);

    const action =
      input.lifecycleStage && input.lifecycleStage !== existing.lifecycleStage
        ? 'LEAD_STAGE_CHANGED'
        : 'LEAD_UPDATED';

    await recordAuditLog(
      {
        orgId: ctx.orgId,
        actorId: ctx.userId,
        action,
        entityType: 'CONTACT',
        entityId: id,
        oldData: {
          firstName: existing.firstName,
          lastName: existing.lastName,
          email: existing.email,
          lifecycleStage: existing.lifecycleStage,
        },
        newData: input,
      },
      tx
    );

    return updated;
  });
}

export async function deleteLead(ctx, id) {
  const existing = await findLeadById(ctx.orgId, id);
  if (!existing) throw new NotFoundError('Lead');

  return prisma.$transaction(async (tx) => {
    const deleted = await softDeleteLeadRecord(ctx.orgId, id, tx);

    await recordAuditLog(
      {
        orgId: ctx.orgId,
        actorId: ctx.userId,
        action: 'LEAD_DELETED',
        entityType: 'CONTACT',
        entityId: id,
        oldData: { firstName: existing.firstName, email: existing.email },
      },
      tx
    );

    return deleted;
  });
}