import { withAuth } from '@/server/http/withAuth';
import { created, ok } from '@/server/http/apiResponse';
import { createLeadSchema, listLeadsQuerySchema } from '@/modules/leads/leads.schema';
import { createLead, listLeads } from '@/modules/leads/leads.service';

export const GET = withAuth(async (request, ctx) => {
  const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
  const query = listLeadsQuerySchema.parse(rawQuery);

  const { items, meta } = await listLeads(ctx.orgId, query);
  return ok(items, meta);
});

export const POST = withAuth(
  async (request, ctx) => {
    const body = await request.json();
    const input = createLeadSchema.parse(body);

    const lead = await createLead(ctx, input);
    return created(lead);
  },
  { allowApiKey: true, requiredScope: 'leads:write' }
);