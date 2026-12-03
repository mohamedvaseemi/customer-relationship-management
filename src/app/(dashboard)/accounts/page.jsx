'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Globe, Loader2, Plus, Search, Users, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { useBusiness } from '@/providers/BusinessProvider';

export default function AccountsPage() {
  const queryClient = useQueryClient();
  const { activeBusinessId, activeBusiness } = useBusiness();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', website: '', industry: '', size: '11-50' });

  const { data: res, isLoading } = useQuery({
    queryKey: ['accounts', activeBusinessId, search],
    queryFn: () =>
      apiClient.get(`/api/v1/accounts${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/accounts', payload),
    onSuccess: () => {
      toast.success('Account created');
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      setModalOpen(false);
      setForm({ name: '', website: '', industry: '', size: '11-50' });
    },
    onError: (err) => toast.error(err.message || 'Failed to create account'),
  });

  const accounts = res?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Accounts
          </h2>
          <p className="text-xs text-zinc-500">
            Client companies under <strong className="text-brand">{activeBusiness?.name}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-xs font-medium text-brand-fg hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />
          New Account
        </button>
      </div>

      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client companies..."
          className="h-9 w-full rounded-md border border-zinc-200 bg-white pl-8 pr-3 text-xs outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-950"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-5 w-5 animate-spin text-brand" />
        </div>
      ) : accounts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <Building2 className="mx-auto h-8 w-8 text-zinc-400" />
          <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">No accounts yet</p>
          <p className="mt-1 text-xs text-zinc-500">Add your first B2B client company to group contacts and deals.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand-soft-fg">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {acc.name}
                    </h3>
                    <p className="text-[11px] text-zinc-500">{acc.industry || 'General'}</p>
                  </div>
                </div>
                {acc.size && (
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {acc.size}
                  </span>
                )}
              </div>

              {acc.website && (
                <a
                  href={acc.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs text-brand hover:underline"
                >
                  <Globe className="h-3 w-3" />
                  {acc.website}
                </a>
              )}

              <div className="mt-4 flex items-center gap-4 border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-900">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {acc._count?.contacts ?? 0} contacts
                </span>
                <span>{acc._count?.deals ?? 0} deals</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Add Client Account</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-zinc-400" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate(form);
              }}
              className="space-y-3"
            >
              <input
                required
                placeholder="Company name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <input
                type="url"
                placeholder="Website (https://...)"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <input
                placeholder="Industry (e.g. SaaS, Retail)"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-fg hover:bg-brand-hover"
              >
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}