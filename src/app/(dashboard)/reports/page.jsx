'use client';

import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { useBusiness } from '@/providers/BusinessProvider';

export default function ReportsPage() {
  const { activeBusinessId, activeBusiness } = useBusiness();

  const { data: res, isLoading } = useQuery({
    queryKey: ['dashboard', 'summary', activeBusinessId],
    queryFn: () => apiClient.get('/api/v1/dashboard/summary'),
  });

  const stages = res?.data?.stageBreakdown || [];
  const kpis = res?.data?.kpis || {};

  function exportCsv() {
    const rows = [
      ['Stage', 'Deals Count', 'Total Value (INR)', 'Win Probability (%)'],
      ...stages.map((s) => [s.name, s.dealCount, s.totalValue, s.winProbability]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexa-report-${activeBusiness?.name || 'workspace'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Reports &amp; Analytics</h2>
          <p className="text-xs text-zinc-500">
            Performance snapshot for <strong className="text-brand">{activeBusiness?.name}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-xs font-medium text-brand-fg hover:bg-brand-hover"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-5 w-5 animate-spin text-brand" />
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-brand" />
            <h3 className="text-sm font-semibold">Pipeline Conversion Breakdown</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                <tr>
                  <th className="py-2.5">Stage</th>
                  <th className="py-2.5">Deals</th>
                  <th className="py-2.5">Win Probability</th>
                  <th className="py-2.5 text-right">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                {stages.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 font-medium">{s.name}</td>
                    <td className="py-3 tabular-nums">{s.dealCount}</td>
                    <td className="py-3 tabular-nums">{s.winProbability}%</td>
                    <td className="py-3 text-right font-semibold tabular-nums">
                      ₹{Number(s.totalValue || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-6 border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-900">
            <span>Total Leads: <strong>{kpis.totalLeads ?? 0}</strong></span>
            <span>Converted Customers: <strong>{kpis.totalCustomers ?? 0}</strong></span>
            <span>Accounts: <strong>{kpis.totalCompanies ?? 0}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}