'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Layers, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';

const DEFAULT_MODULES = [
  { key: 'leads', label: 'Leads', desc: 'Capture and qualify incoming prospects.' },
  { key: 'contacts', label: 'Contacts', desc: 'Maintain customer contact directory.' },
  { key: 'accounts', label: 'Accounts', desc: 'Track company accounts and relationships.' },
  { key: 'deals', label: 'Deals Pipeline', desc: 'Manage stages, values, and deal progress.' },
  { key: 'activities', label: 'Activities', desc: 'Log calls, meetings, and follow-up tasks.' },
  { key: 'tickets', label: 'Support Tickets', desc: 'Handle customer issues and resolutions.' },
  { key: 'ai', label: 'AI Copilot', desc: 'Chat with configured LLM/Ollama models.' },
];

export default function ModulesSettingsPage() {
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState({
    leads: true,
    contacts: true,
    accounts: true,
    deals: true,
    activities: true,
    tickets: true,
    ai: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['workspace', 'settings'],
    queryFn: () => apiClient.get('/api/v1/workspace/settings'),
  });

  useEffect(() => {
    const savedModules = data?.data?.settings?.modules || data?.data?.modules;
    if (savedModules && typeof savedModules === 'object') {
      setEnabled((prev) => ({ ...prev, ...savedModules }));
    }
  }, [data?.data]);

  const mutation = useMutation({
    mutationFn: (modules) =>
      apiClient.patch('/api/v1/workspace/settings', { modules }),
    onSuccess: () => {
      toast.success('Module preferences saved');
      queryClient.invalidateQueries({ queryKey: ['workspace', 'settings'] });
    },
    onError: (err) => toast.error(err?.message || 'Failed to save modules'),
  });

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Layers className="h-4 w-4 text-brand" />
          Workspace Modules
        </h2>
        <p className="text-xs text-zinc-500">
          Toggle active CRM modules for your organization.
        </p>
      </div>

      <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
        {DEFAULT_MODULES.map((mod) => (
          <label
            key={mod.key}
            className="flex cursor-pointer items-center justify-between py-3"
          >
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {mod.label}
              </p>
              <p className="text-[11px] text-zinc-500">{mod.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(enabled[mod.key])}
              onChange={(e) =>
                setEnabled((prev) => ({ ...prev, [mod.key]: e.target.checked }))
              }
              className="h-4 w-4 rounded border-zinc-300 text-brand focus:ring-brand"
            />
          </label>
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(enabled)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-semibold text-brand-fg hover:bg-brand-hover disabled:opacity-60"
        >
          {mutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          Save Modules
        </button>
      </div>
    </div>
  );
}