import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';

export const DELETE = withAuth(
  async (request, ctx, { params }) => {
    const { id } = await params;
    const activeBusinessId = request.headers.get('x-business-id');

    if (activeBusinessId && activeBusinessId === id) {
      throw new AppError(
        'Cannot remove the currently active business. Switch to another business first.',
        400
      );
    }

    const existing = await prisma.business.findFirst({
      where: { id, orgId: ctx.orgId },
      select: { id: true, isPrimary: true },
    });

    if (!existing) {
      throw new AppError('Business connection not found', 404);
    }

    if (existing.isPrimary) {
      throw new AppError('Primary workspace cannot be removed', 400);
    }

    await prisma.business.delete({
      where: { id: existing.id },
    });

    return ok({ removedId: existing.id });
  },
  { roles: ['OWNER', 'ADMIN'] }
);