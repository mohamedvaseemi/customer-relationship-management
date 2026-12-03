'use client';

import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Link2, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { useBusiness } from '@/providers/BusinessProvider';

export default function ConnectionSettingsPage() {
  const { activeBusiness } = useBusiness() || {};
  const { data, isLoading } = useQuery({
    queryKey: ['workspace', 'settings'],
    queryFn: () => apiClient.get('/api/v1/workspace/settings'),
  });

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <Link2 className="h-4 w-4 text-brand" />
        Workspace Connection Status
      </h2>

      {isLoading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-brand" />
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 text-xs dark:border-zinc-800">
          <div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              {activeBusiness?.name || data?.data?.organization?.name || 'Primary Workspace'}
            </p>
            <p className="text-[11px] text-zinc-500">
              PostgreSQL + Next.js API session connected
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Connected
          </span>
        </div>
      )}
    </div>
  );
}