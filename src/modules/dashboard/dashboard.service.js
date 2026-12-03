import { prisma } from '@/db/prisma';

export async function getDashboardSummary(ctx) {
  const db = ctx?.db || prisma;
  const orgId = ctx?.orgId;
  const businessId = ctx?.businessId;

  if (!orgId) {
    return getEmptySummary();
  }

  // Permissive filter: matches current business OR global org records
  const baseWhere = {
    orgId,
    ...(businessId
      ? {
          OR: [{ businessId }, { businessId: null }],
        }
      : {}),
  };

  try {
    const [
      totalContacts,
      leadsList,
      deals,
      tickets,
      recentActivities,
    ] = await Promise.all([
      db.contact.count({ where: { orgId } }).catch(() => 0),
      db.contact.findMany({
        where: { orgId },
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          lifecycleStage: true,
        },
      }).catch(() => []),
      db.deal.findMany({
        where: { orgId },
        select: { id: true, stage: true, amount: true, title: true, businessId: true },
      }).catch(() => []),
      db.ticket ? db.ticket.findMany({
        where: { orgId },
        select: { id: true, status: true, priority: true },
      }).catch(() => []) : Promise.resolve([]),
      db.activity ? db.activity.findMany({
        where: { orgId },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }).catch(() => []) : Promise.resolve([]),
    ]);

    // Calculate deal metrics
    const wonDeals = deals.filter((d) => {
      const s = String(d.stage || '').toUpperCase().replace(/[\s_-]+/g, '');
      return s === 'CLOSEDWON' || s === 'WON';
    });

    const lostDeals = deals.filter((d) => {
      const s = String(d.stage || '').toUpperCase().replace(/[\s_-]+/g, '');
      return s === 'CLOSEDLOST' || s === 'LOST';
    });

    const activeDealsList = deals.filter(
      (d) => !wonDeals.includes(d) && !lostDeals.includes(d)
    );

    const wonRevenue = wonDeals.reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const pipelineValue = activeDealsList.reduce((sum, d) => sum + Number(d.amount || 0), 0);

    const winRate =
      deals.length > 0 ? Math.round((wonDeals.length / deals.length) * 100) : 0;

    // Build stage breakdown for Vertical Bars & Donut Pie
    const stageMap = {};
    deals.forEach((d) => {
      const stageName = d.stage || 'New Lead';
      if (!stageMap[stageName]) {
        stageMap[stageName] = {
          id: stageName.toLowerCase().replace(/\s+/g, '-'),
          name: stageName,
          stage: stageName,
          count: 0,
          dealCount: 0,
          value: 0,
          totalAmount: 0,
        };
      }
      stageMap[stageName].count += 1;
      stageMap[stageName].dealCount += 1;
      stageMap[stageName].value += Number(d.amount || 0);
      stageMap[stageName].totalAmount += Number(d.amount || 0);
    });
    const stageBreakdown = Object.values(stageMap);

    const payload = {
      // Direct KPI metrics
      wonRevenue,
      totalRevenue: wonRevenue,
      pipelineValue,
      activePipelineValue: pipelineValue,
      activeLeads: totalContacts,
      totalLeads: totalContacts,
      winRate,

      // Nested kpis object (matches DashboardView.jsx fallbacks)
      kpis: {
        totalRevenue: wonRevenue,
        pipelineValue,
        activeLeads: totalContacts,
        winRate,
      },

      // Charts & Collections
      stageBreakdown,
      pipelineStages: stageBreakdown,
      recentLeads: leadsList,
      contacts: leadsList,
      upcomingActivities: recentActivities || [],
      openTickets: tickets.filter((t) => !['CLOSED', 'RESOLVED'].includes(String(t.status).toUpperCase())).length,
    };

    return payload;
  } catch (err) {
    console.error('[DASHBOARD_SUMMARY_ERROR]', err);
    return getEmptySummary();
  }
}

function getEmptySummary() {
  const empty = {
    wonRevenue: 0,
    totalRevenue: 0,
    pipelineValue: 0,
    activePipelineValue: 0,
    activeLeads: 0,
    totalLeads: 0,
    winRate: 0,
    kpis: { totalRevenue: 0, pipelineValue: 0, activeLeads: 0, winRate: 0 },
    stageBreakdown: [],
    recentLeads: [],
    upcomingActivities: [],
    openTickets: 0,
  };
  return empty;
}