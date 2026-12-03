import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { updateLeadSchema, uuidParamSchema } from '@/modules/leads/leads.schema';
import { deleteLead, getLead, updateLead } from '@/modules/leads/leads.service';

export const GET = withAuth(async (_request, ctx) => {
  const id = uuidParamSchema.parse(ctx.params.id);
  const lead = await getLead(ctx.orgId, id);
  return ok(lead);
});

export const PATCH = withAuth(async (request, ctx) => {
  const id = uuidParamSchema.parse(ctx.params.id);
  const body = await request.json();
  const input = updateLeadSchema.parse(body);

  const lead = await updateLead(ctx, id, input);
  return ok(lead);
});

export const DELETE = withAuth(
  async (_request, ctx) => {
    const id = uuidParamSchema.parse(ctx.params.id);
    const result = await deleteLead(ctx, id);
    return ok(result);
  },
  { roles: ['OWNER', 'ADMIN', 'MANAGER'] }
);