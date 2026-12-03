import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = globalThis;

if (!globalForPrisma.prismaClients) {
  globalForPrisma.prismaClients = new Map();
}

if (!globalForPrisma.pgPools) {
  globalForPrisma.pgPools = new Map();
}

const REGION_URL_MAP = {
  ap: process.env.DATABASE_URL_AP || process.env.DATABASE_URL,
  eu: process.env.DATABASE_URL_EU || process.env.DATABASE_URL,
  us: process.env.DATABASE_URL_US || process.env.DATABASE_URL,
};

export const SUPPORTED_REGIONS = ['ap', 'eu', 'us'];
export const DEFAULT_REGION = 'ap';

function cleanConnectionString(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    // Remove query params that force pg into strict SSL mode
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('sslcert');
    parsed.searchParams.delete('sslkey');
    parsed.searchParams.delete('sslrootcert');
    return parsed.toString();
  } catch {
    return rawUrl
      .replace(/([?&])sslmode=[^&]+(&|$)/, '$1')
      .replace(/[?&]$/, '');
  }
}

function buildPoolConfig(rawUrl) {
  const isLocalhost =
    rawUrl.includes('localhost') || rawUrl.includes('127.0.0.1');

  // Strip sslmode from the URL so our explicit ssl config governs the socket
  const connectionString = cleanConnectionString(rawUrl);

  const baseConfig = {
    connectionString,
    max: process.env.NODE_ENV === 'production' ? 10 : 3,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  };

  if (!isLocalhost) {
    baseConfig.ssl = {
      rejectUnauthorized: false,
    };
  }

  return baseConfig;
}

/**
 * Returns a pooled PrismaClient for the requested standalone region.
 * @param {'ap' | 'eu' | 'us'} [region='ap']
 */
export function getPrismaClient(region = DEFAULT_REGION) {
  const normalizedRegion = String(region || DEFAULT_REGION).toLowerCase().trim();
  const targetRegion = REGION_URL_MAP[normalizedRegion] ? normalizedRegion : DEFAULT_REGION;
  const targetUrl = REGION_URL_MAP[targetRegion];

  if (!targetUrl) {
    throw new Error(`Missing database connection URL for region: ${targetRegion}`);
  }

  if (globalForPrisma.prismaClients.has(targetRegion)) {
    return globalForPrisma.prismaClients.get(targetRegion);
  }

  let pool = globalForPrisma.pgPools.get(targetRegion);
  if (!pool) {
    pool = new Pool(buildPoolConfig(targetUrl));
    globalForPrisma.pgPools.set(targetRegion, pool);
  }

  const adapter = new PrismaPg(pool);

  const client = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

  globalForPrisma.prismaClients.set(targetRegion, client);
  return client;
}

export const prisma = getPrismaClient(DEFAULT_REGION);