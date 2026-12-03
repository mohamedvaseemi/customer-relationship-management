import { z } from 'zod';
import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { AppError } from '@/server/http/errors';
import { prisma } from '@/db/prisma';

const saveConnectorSchema = z
  .object({
    connectorId: z.string().optional(),
    id: z.string().optional(),
    apiKey: z.string().optional(),
    endpointUrl: z.string().optional(),
    defaultModel: z.string().optional(),
    model: z.string().optional(),
    models: z.array(z.string()).optional(),
    isDefault: z.boolean().optional(),
  })
  .passthrough();

export const GET = withAuth(async (_request, ctx) => {
  const orgId = ctx?.orgId || ctx?.user?.orgId;
  if (!orgId) throw new AppError('Organization context missing', 400);

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { settings: true },
  });

  const connectors =
    org?.settings && typeof org.settings === 'object' && org.settings.connectors
      ? org.settings.connectors
      : {};

  // Return raw connector configs directly without masking apiKey
  return ok(connectors);
});

export const POST = withAuth(async (request, ctx) => {
  const orgId = ctx?.orgId || ctx?.user?.orgId;
  if (!orgId) throw new AppError('Organization context missing', 400);

  const body = saveConnectorSchema.parse(await request.json());
  const connectorKey = body.connectorId || body.id;

  if (!connectorKey) {
    throw new AppError('connectorId is required', 400);
  }

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { settings: true },
  });

  const existingSettings =
    org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const connectors = { ...(existingSettings.connectors || {}) };
  const prev = connectors[connectorKey] || {};

  const resolvedModel =
    body.defaultModel ?? body.model ?? prev.defaultModel ?? prev.model;

  connectors[connectorKey] = {
    ...prev,
    ...body,
    id: connectorKey,
    connectorId: connectorKey,
    apiKey: body.apiKey !== undefined ? body.apiKey.trim() : prev.apiKey,
    endpointUrl:
      body.endpointUrl !== undefined ? body.endpointUrl.trim() : prev.endpointUrl,
    defaultModel: resolvedModel,
    model: resolvedModel,
    models: body.models ?? prev.models,
    updatedAt: new Date().toISOString(),
  };

  await prisma.organization.update({
    where: { id: orgId },
    data: {
      settings: {
        ...existingSettings,
        connectors,
      },
    },
  });

  return ok(connectors[connectorKey]);
});

export const DELETE = withAuth(async (request, ctx) => {
  const orgId = ctx?.orgId || ctx?.user?.orgId;
  if (!orgId) throw new AppError('Organization context missing', 400);

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) throw new AppError('Connector id is required', 400);

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { settings: true },
  });

  const existingSettings =
    org?.settings && typeof org.settings === 'object' ? org.settings : {};
  const connectors = { ...(existingSettings.connectors || {}) };
  delete connectors[id];

  await prisma.organization.update({
    where: { id: orgId },
    data: {
      settings: {
        ...existingSettings,
        connectors,
      },
    },
  });

  return ok({ deleted: id });
});