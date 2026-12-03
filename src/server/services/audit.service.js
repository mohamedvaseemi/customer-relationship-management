import { prisma } from '@/db/prisma';

export async function recordAuditLog(
  { orgId, actorId = null, action, entityType, entityId, oldData = null, newData = null },
  db = prisma
) {
  return db.auditLog.create({
    data: {
      orgId,
      actorId,
      action,
      entityType,
      entityId,
      oldData,
      newData,
    },
  });
}