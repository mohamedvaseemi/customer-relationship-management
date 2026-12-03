import { withAuth } from '@/server/http/withAuth';
import { ok } from '@/server/http/apiResponse';
import { prisma } from '@/db/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const GET = withAuth(async (request, ctx) => {
  const db = ctx?.db || prisma;
  const orgId = ctx?.orgId;

  let contacts = [];
  try {
    contacts = await db.contact.findMany({
      where: orgId ? { orgId } : {},
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  } catch (e) {
    console.error('[SUMMARY_CONTACTS_ERROR]', e.message);
  }

  let deals = [];
  try {
    deals = await db.deal.findMany({
      where: orgId ? { orgId } : {},
      orderBy: { createdAt: 'desc' },
    });
  } catch (e) {
    console.error('[SUMMARY_DEALS_ERROR]', e.message);
  }

  // 3. Fetch open tickets safely matching TicketStatus enum
  let openTickets = 0;
  try {
    if (db.ticket?.count) {
      openTickets = await db.ticket.count({
        where: {
          ...(orgId ? { orgId } : {}),
          status: {
            in: ['OPEN', 'IN_PROGRESS', 'WAITING_ON_CUSTOMER'],
          },
          deletedAt: null,
        },
      });
    }
  } catch (e) {
    console.error('[SUMMARY_TICKETS_ERROR]', e.message);
  }

  let recentActivities = [];
  try {
    if (db.activity?.findMany) {
      recentActivities = await db.activity.findMany({
        where: orgId ? { orgId } : {},
        take: 5,
        orderBy: { createdAt: 'desc' },
      });
    }
  } catch (e) {
    console.error('[SUMMARY_ACTIVITIES_ERROR]', e.message);
  }

  // Robust Stage Normalizer
  function isWon(stage) {
    const s = String(stage || '').toLowerCase().replace(/[^a-z]/g, '');
    return s.includes('won') || s === 'closedwon';
  }

  function isLost(stage) {
    const s = String(stage || '').toLowerCase().replace(/[^a-z]/g, '');
    return s.includes('lost') || s === 'closedlost';
  }

  const wonDeals = deals.filter((d) => isWon(d.stage));
  const lostDeals = deals.filter((d) => isLost(d.stage));
  const activeDealsList = deals.filter((d) => !isWon(d.stage) && !isLost(d.stage));

  const wonRevenue = wonDeals.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const pipelineValue = activeDealsList.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const winRate = deals.length > 0 ? Math.round((wonDeals.length / deals.length) * 100) : 0;

  // Build structured stages for visualization
  const stageMap = {};
  deals.forEach((d) => {
    const rawStage = d.stage || 'New Lead';
    if (!stageMap[rawStage]) {
      stageMap[rawStage] = {
        id: rawStage.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name: rawStage,
        stage: rawStage,
        count: 0,
        dealCount: 0,
        value: 0,
        totalAmount: 0,
        isWon: isWon(rawStage),
        isLost: isLost(rawStage),
      };
    }
    stageMap[rawStage].count += 1;
    stageMap[rawStage].dealCount += 1;
    stageMap[rawStage].value += Number(d.amount || 0);
    stageMap[rawStage].totalAmount += Number(d.amount || 0);
  });

  const stageBreakdown = Object.values(stageMap);

  const responsePayload = {
    wonRevenue,
    totalRevenue: wonRevenue,
    pipelineValue,
    activePipelineValue: pipelineValue,
    activeLeads: contacts.length,
    totalLeads: contacts.length,
    winRate,
    dealWinRate: winRate,
    activeDeals: activeDealsList.length,
    totalDeals: deals.length,
    kpis: {
      totalRevenue: wonRevenue,
      pipelineValue,
      activeLeads: contacts.length,
      winRate,
    },
    stageBreakdown,
    pipelineStages: stageBreakdown,
    recentLeads: contacts,
    upcomingActivities: recentActivities,
    openTickets,
  };

  return ok(responsePayload);
});