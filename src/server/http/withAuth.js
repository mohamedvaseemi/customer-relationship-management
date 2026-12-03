import { cookies } from 'next/headers';
import { getSession } from '@/server/auth/session';
import { ForbiddenError, UnauthorizedError } from '@/server/http/errors';
import { handleApiError } from '@/server/http/apiResponse';
import { prisma, getPrismaClient, DEFAULT_REGION } from '@/db/prisma';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VALID_REGIONS = new Set(['ap', 'eu', 'us']);

export function withAuth(handler, options = {}) {
  return async function routeHandler(request, routeContext) {
    try {
      const session = await getSession();

      if (!session || !session.userId || !session.orgId) {
        throw new UnauthorizedError('Authentication required');
      }

      if (options.roles?.length && !options.roles.includes(session.role)) {
        throw new ForbiddenError('You do not have permission to perform this action');
      }

      const cookieStore = await cookies();

      // Resolve Active Business ID
      const rawBusinessId =
        cookieStore.get('kibon_business_id')?.value ||
        cookieStore.get('nexa_business_id')?.value;
      const businessId =
        rawBusinessId && rawBusinessId !== 'default' && UUID_REGEX.test(rawBusinessId)
          ? rawBusinessId
          : null;

      // Resolve Standalone Database Region
      const cookieRegion =
        cookieStore.get('kibon_region')?.value ||
        cookieStore.get('region')?.value;
      const fallbackRegion =
        typeof DEFAULT_REGION !== 'undefined' ? DEFAULT_REGION : 'ap';
      const resolvedRegion = session.region || cookieRegion || fallbackRegion;
      const region = VALID_REGIONS.has(resolvedRegion) ? resolvedRegion : 'ap';

      // Attach regional standalone Prisma client
      let db = prisma;
      if (typeof getPrismaClient === 'function') {
        try {
          db = getPrismaClient(region);
        } catch {
          db = prisma;
        }
      }

      const ctx = {
        userId: session.userId,
        orgId: session.orgId,
        role: session.role,
        businessId,
        region,
        db,
        user: {
          id: session.userId,
          email: session.email || '',
          name: session.name || session.fullName || 'User',
        },
      };

      return await handler(request, ctx, routeContext);
    } catch (error) {
      return handleApiError(error);
    }
  };
}