'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Loader2, Save, User } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { useAuth } from '@/providers/AuthProvider';
import { useBusiness } from '@/providers/BusinessProvider';

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const auth = useAuth() || {};
  const { activeBusiness } = useBusiness() || {};
  const user = auth.user || null;

  const { data: settingsRes, isLoading } = useQuery({
    queryKey: ['workspace', 'settings'],
    queryFn: () => apiClient.get('/api/v1/workspace/settings'),
  });

  const [orgName, setOrgName] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  useEffect(() => {
    const org = settingsRes?.data?.organization || settingsRes?.data;
    if (org) {
      if (org.name) setOrgName(org.name);
      if (org.timezone) setTimezone(org.timezone);
    }
  }, [settingsRes?.data]);

  const saveMutation = useMutation({
    mutationFn: (payload) => apiClient.patch('/api/v1/workspace/settings', payload),
    onSuccess: () => {
      toast.success('Workspace settings updated');
      queryClient.invalidateQueries({ queryKey: ['workspace', 'settings'] });
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to update settings');
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    saveMutation.mutate({ name: orgName.trim(), timezone });
  }

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Account Summary */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <User className="h-4 w-4 text-brand" />
          Account Profile
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-medium text-zinc-500">Name</p>
            <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {user?.name || '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-500">Email</p>
            <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {user?.email || '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-zinc-500">Active Business</p>
            <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {activeBusiness?.name || 'Default Workspace'}
            </p>
          </div>
        </div>
      </div>

      {/* Workspace Settings Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Building2 className="h-4 w-4 text-brand" />
          Workspace Preferences
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Organization Name
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Your company name"
              className="h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-semibold text-brand-fg transition hover:bg-brand-hover disabled:opacity-60"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}