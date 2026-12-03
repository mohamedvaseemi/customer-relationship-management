'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2, Mail, Shield, Users } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';

export default function TeamSettingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['workspace', 'settings'],
    queryFn: () => apiClient.get('/api/v1/workspace/settings'),
  });

  const members = data?.data?.members || data?.data?.organization?.members || [];

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Users className="h-4 w-4 text-brand" />
            Team Members
          </h2>
          <p className="text-xs text-zinc-500">
            Users with access to this organization workspace.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-brand" />
        </div>
      ) : members.length === 0 ? (
        <p className="py-6 text-center text-xs text-zinc-400">
          Workspace owner account is active. Team member invitations can be managed here.
        </p>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
          {members.map((m) => (
            <div key={m.id || m.email} className="flex items-center justify-between py-3 text-xs">
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {m.name || 'Team Member'}
                </p>
                <p className="flex items-center gap-1 text-[11px] text-zinc-500">
                  <Mail className="h-3 w-3" />
                  {m.email}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <Shield className="h-3 w-3 text-brand" />
                {m.role || 'Member'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}