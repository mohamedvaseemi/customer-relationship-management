import { NextResponse } from 'next/server';
import { getPrismaClient } from '@/db/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Optional: Protect endpoint with a secret query param or header
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get('secret');

  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const regions = ['AP', 'EU', 'US'];
  const results = {};

  await Promise.all(
    regions.map(async (region) => {
      try {
        const db = getPrismaClient(region);
        await db.$queryRaw`SELECT 1`;
        results[region] = 'ALIVE';
      } catch (err) {
        results[region] = `ERROR: ${err.message}`;
      }
    })
  );

  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    regions: results,
  });
}