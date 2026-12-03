import crypto from 'node:crypto';
import { prisma } from '@/db/prisma';

export function hashApiKey(rawKey) {
  return crypto.createHash('sha256').update(rawKey).digest('hex');
}

export function generateApiKey() {
  const random = crypto.randomBytes(24).toString('base64url');
  const rawKey = `crm_live_${random}`;
  const keyPrefix = rawKey.slice(0, 16);
  const keyHash = hashApiKey(rawKey);

  // Return rawKey ONCE to the user; only store keyPrefix + keyHash in DB
  return { rawKey, keyPrefix, keyHash };
}

export async function authenticateApiKey(rawKey, requiredScope = null) {
  if (!rawKey || !rawKey.startsWith('crm_live_')) return null;

  const keyHash = hashApiKey(rawKey);
  const record = await prisma.apiKey.findUnique({
    where: { keyHash },
    select: { id: true, orgId: true, scopes: true },
  });

  if (!record) return null;

  if (requiredScope && !record.scopes.includes(requiredScope) && !record.scopes.includes('*')) {
    return null;
  }

  // Fire-and-forget timestamp update
  prisma.apiKey
    .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
    .catch(() => {});

  return {
    orgId: record.orgId,
    apiKeyId: record.id,
    scopes: record.scopes,
  };
}