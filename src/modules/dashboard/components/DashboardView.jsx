'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Building2,
  CircleDollarSign,
  Clock,
  Layers,
  Loader2,
  PieChart as PieIcon,
  Plus,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { useBusiness } from '@/providers/BusinessProvider';
import { cn } from '@/lib/utils';

// 1. High-Tech Analytical Trend Area/Wave Graph
function PipelineTrendGraph({ stages = [] }) {
  if (!stages || stages.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-xs text-zinc-500">
        No active pipeline stages recorded.
      </div>
    );
  }

  const maxVal = Math.max(
    ...stages.map((s) => Number(s.totalAmount ?? s.value ?? 0)),
    1
  );

  const width = 640;
  const height = 180;
  const paddingX = 48;
  const paddingY = 28;

  const points = stages.map((stage, idx) => {
    const val = Number(stage.totalAmount ?? stage.value ?? 0);
    const x =
      stages.length === 1
        ? width / 2
        : paddingX + (idx / (stages.length - 1)) * (width - paddingX * 2);
    const y = height - paddingY - (val / maxVal) * (height - paddingY * 2);
    return {
      x,
      y,
      val,
      count: Number(stage.dealCount ?? stage.count ?? 0),
      name: stage.name || stage.stage,
    };
  });

  const linePath =
    stages.length === 1
      ? `M ${points[0].x - 60} ${points[0].y} L ${points[0].x + 60} ${points[0].y}`
      : points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`, '');

  const areaPath =
    stages.length === 1
      ? `M ${points[0].x - 60} ${height - paddingY} L ${points[0].x - 60} ${points[0].y} L ${points[0].x + 60} ${points[0].y} L ${points[0].x + 60} ${height - paddingY} Z`
      : `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  return (
    <div className="relative w-full overflow-hidden pt-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="kibonGraphGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Reference Grid lines */}
        <line
          x1={paddingX}
          y1={paddingY}
          x2={width - paddingX}
          y2={paddingY}
          stroke="currentColor"
          strokeDasharray="4 4"
          className="text-zinc-200 dark:text-zinc-800"
        />
        <line
          x1={paddingX}
          y1={height / 2}
          x2={width - paddingX}
          y2={height / 2}
          stroke="currentColor"
          strokeDasharray="4 4"
          className="text-zinc-200 dark:text-zinc-800"
        />
        <line
          x1={paddingX}
          y1={height - paddingY}
          x2={width - paddingX}
          y2={height - paddingY}
          stroke="currentColor"
          className="text-zinc-200 dark:text-zinc-800"
        />

        {/* Shaded Area */}
        <path d={areaPath} fill="url(#kibonGraphGradient)" />

        {/* Primary Trend Line */}
        <path
          d={linePath}
          fill="none"
          stroke="#6366F1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Point Markers */}
        {points.map((p, i) => (
          <g key={i} className="group cursor-pointer">
            <circle
              cx={p.x}
              cy={p.y}
              r="5.5"
              className="fill-white stroke-brand stroke-[3px] transition-transform group-hover:scale-125 dark:fill-zinc-950"
            />
            <text
              x={p.x}
              y={p.y - 12}
              textAnchor="middle"
              className="fill-zinc-800 text-[11px] font-bold tabular-nums dark:fill-zinc-200"
            >
              ₹{p.val.toLocaleString('en-IN')}
            </text>
          </g>
        ))}
      </svg>

      {/* Stage Legend along the bottom */}
      <div className="mt-3 flex items-center justify-between px-6 text-xs">
        {points.map((p, i) => (
          <div key={i} className="flex flex-col items-center">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">{p.name}</span>
            <span className="text-[10px] text-zinc-400">
              {p.count} {p.count === 1 ? 'deal' : 'deals'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 2. Circular Analytics Ring Meter
function PipelineCircleAnalytics({ stages = [] }) {
  const totalVal = stages.reduce(
    (sum, s) => sum + Number(s.totalAmount ?? s.value ?? 0),
    0
  );
  const totalDeals = stages.reduce(
    (acc, s) => acc + Number(s.dealCount ?? s.count ?? 0),
    0
  );

  if (totalDeals === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-xs text-zinc-400">
        No deals created yet.
      </div>
    );
  }

  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;
  const colors = ['#6366F1', '#06B6D4', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];

  const segments = stages.map((stage, i) => {
    const val = Number(stage.totalAmount ?? stage.value ?? 0);
    const fraction = totalVal > 0 ? val / totalVal : 1 / stages.length;
    const strokeDasharray = `${fraction * circumference} ${circumference}`;
    const strokeDashoffset = -currentOffset;
    currentOffset += fraction * circumference;

    return {
      name: stage.name || stage.stage,
      val,
      count: Number(stage.dealCount ?? stage.count ?? 0),
      percent: Math.round(fraction * 100),
      color: colors[i % colors.length],
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="flex flex-col items-center justify-center gap-8 py-2 sm:flex-row">
      <div className="relative flex shrink-0 items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-zinc-100 dark:text-zinc-800/80"
          />
          {segments.map((seg, i) => (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={seg.strokeDasharray}
              strokeDashoffset={seg.strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
          ))}
        </svg>

        <div className="pointer-events-none absolute flex flex-col items-center text-center">
          <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
            Pipeline
          </span>
          <span className="text-base font-extrabold text-zinc-900 tabular-nums dark:text-zinc-100">
            ₹{totalVal.toLocaleString('en-IN')}
          </span>
          <span className="mt-0.5 rounded-full bg-brand-soft px-1.5 py-0.5 text-[9px] font-semibold text-brand-soft-fg">
            {totalDeals} active
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
        {segments.map((seg, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-900/60"
          >
            <span
              className="h-3 w-3 shrink-0 rounded-full shadow-xs"
              style={{ backgroundColor: seg.color }}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className="truncate text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {seg.name}
                </p>
                <span className="text-[11px] font-semibold text-zinc-500 tabular-nums">
                  {seg.percent}%
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-400 tabular-nums">
                ₹{seg.val.toLocaleString('en-IN')} · {seg.count} deals
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardView() {
  const { activeBusiness } = useBusiness();
  const [chartMode, setChartMode] = useState('graph'); // 'graph' | 'circle'
  const [isPaused, setIsPaused] = useState(false);

  const { data: res, isLoading } = useQuery({
    queryKey: ['dashboard', 'summary', activeBusiness?.id],
    queryFn: () => apiClient.get('/api/v1/dashboard/summary'),
  });

  // 5-second automatic toggle between Graph and Circle Analytics
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setChartMode((prev) => (prev === 'graph' ? 'circle' : 'graph'));
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  if (isLoading) {
    return (
      <div className="flex h-[75vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
      </div>
    );
  }

  // Safely unwrap API response
  const raw = res?.data;
  const summary = raw && 'data' in raw && raw.data ? raw.data : raw || {};

  const kpis = {
    totalRevenue:
      summary?.kpis?.totalRevenue ?? summary?.wonRevenue ?? summary?.revenue ?? 0,
    pipelineValue:
      summary?.kpis?.pipelineValue ?? summary?.pipelineValue ?? summary?.activePipelineValue ?? 0,
    activeLeads:
      summary?.kpis?.activeLeads ?? summary?.activeLeads ?? summary?.totalLeads ?? 0,
    winRate:
      summary?.kpis?.winRate ?? summary?.winRate ?? summary?.dealWinRate ?? 0,
  };

  const stageBreakdown = summary?.stageBreakdown || summary?.pipelineStages || [];
  const recentLeads = summary?.recentLeads || summary?.contacts || [];
  const upcomingActivities = summary?.upcomingActivities || summary?.recentActivities || [];

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-soft text-brand-soft-fg">
              <Building2 className="h-3.5 w-3.5" />
            </span>
            <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {activeBusiness?.name || 'CRM Workspace'}
            </h1>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              Live Pipeline
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            Real-time pipeline metrics, lead generation, and automated follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/ai"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft px-3.5 text-xs font-medium text-brand-soft-fg transition hover:bg-brand-soft/70"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask Kibon AI
          </Link>
          <Link
            href="/deals"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-800 shadow-2xs hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            New Deal
          </Link>
          <Link
            href="/leads"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-medium text-brand-fg shadow-2xs transition hover:bg-brand-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            New Lead
          </Link>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Won Revenue</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CircleDollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
              ₹{Number(kpis.totalRevenue || 0).toLocaleString('en-IN')}
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              <span>Closed deals in this business</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Active Pipeline Value</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-fg">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
              ₹{Number(kpis.pipelineValue || 0).toLocaleString('en-IN')}
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
              <span>Across all open stages</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Active Leads</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
              {kpis.activeLeads || 0}
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
              <span>Top-of-funnel prospects</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Deal Win Rate</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <UserCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
              {kpis.winRate || 0}%
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
              <span>Converted vs Lost deals</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Pipeline Breakdown (Graph / Circle) & AI Copilot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Pipeline Stages Breakdown
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand-soft-fg">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
                  Auto 5s
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                {chartMode === 'graph' ? 'Wave Velocity & Pipeline Trend' : 'Concentric Ring Volume Distribution'}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setChartMode('graph')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition',
                    chartMode === 'graph'
                      ? 'bg-brand text-brand-fg shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                  )}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Graph
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('circle')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition',
                    chartMode === 'circle'
                      ? 'bg-brand text-brand-fg shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                  )}
                >
                  <PieIcon className="h-3.5 w-3.5" />
                  Circle
                </button>
              </div>

              <Link
                href="/deals"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
              >
                Kanban <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-5 min-h-[224px]">
            {chartMode === 'graph' ? (
              <PipelineTrendGraph stages={stageBreakdown} />
            ) : (
              <PipelineCircleAnalytics stages={stageBreakdown} />
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950 lg:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-brand">
              <Bot className="h-5 w-5" />
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Kibon AI Assistant
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500">
              Query live telemetry or generate proposals directly for{' '}
              <strong className="text-zinc-700 dark:text-zinc-300">
                {activeBusiness?.name || 'this workspace'}
              </strong>.
            </p>

            <div className="space-y-2 pt-2">
              {[
                'Summarize deals closing this month',
                'Draft a follow-up for newest lead',
                'Identify bottleneck pipeline stages',
              ].map((promptText) => (
                <Link
                  key={promptText}
                  href="/ai"
                  className="block rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 text-xs text-zinc-700 transition hover:border-brand/40 hover:bg-brand-soft/30 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
                >
                  “{promptText}”
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/ai"
            className="mt-5 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-brand text-xs font-semibold text-brand-fg transition hover:bg-brand-hover"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Launch AI Chat
          </Link>
        </div>
      </div>

      {/* 4. Bottom Lists: Recent Leads & Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Recent Leads</h2>
              <p className="text-xs text-zinc-500">Newly captured prospect contacts.</p>
            </div>
            <Link href="/leads" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
              All Leads <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-900">
            {recentLeads.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-400">No leads recorded yet.</p>
            ) : (
              recentLeads.slice(0, 5).map((lead) => (
                <div key={lead.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0 flex-1 pr-4">
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {lead.firstName} {lead.lastName || ''}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">
                      {lead.email || lead.phone || 'No direct contact'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand-soft-fg">
                    {lead.lifecycleStage || 'LEAD'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Action Items &amp; Tasks</h2>
              <p className="text-xs text-zinc-500">Follow-up reminders, calls, and meetings.</p>
            </div>
            <Link href="/activities" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
              View Agenda <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-900">
            {upcomingActivities.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-400">No pending tasks or calls scheduled.</p>
            ) : (
              upcomingActivities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                      <Clock className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{act.subject}</p>
                      <p className="text-[11px] text-zinc-500">
                        {act.type} · {act.dueAt ? new Date(act.dueAt).toLocaleDateString('en-IN') : 'No due date'}
                      </p>
                    </div>
                  </div>
                  <Link href="/activities" className="text-xs font-medium text-zinc-400 hover:text-brand">Open</Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}