'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, IndianRupee, Loader2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { useBusiness } from '@/providers/BusinessProvider';

function formatINR(val) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(val || 0));
}

export default function DealsPage() {
  const queryClient = useQueryClient();
  const { activeBusinessId, activeBusiness } = useBusiness();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', stageId: '' });

  const { data: res, isLoading } = useQuery({
    queryKey: ['deals', activeBusinessId],
    queryFn: () => apiClient.get('/api/v1/deals'),
  });

  const createDeal = useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/deals', payload),
    onSuccess: () => {
      toast.success('Deal added to pipeline');
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setModalOpen(false);
      setForm({ title: '', amount: '', stageId: '' });
    },
    onError: (err) => toast.error(err.message || 'Could not create deal'),
  });

  const moveDeal = useMutation({
    mutationFn: ({ id, stageId }) => apiClient.patch(`/api/v1/deals/${id}`, { stageId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const stages = res?.data?.stages || [];
  const deals = res?.data?.deals || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Deals Pipeline
          </h2>
          <p className="text-xs text-zinc-500">
            Kanban board for <strong className="text-brand">{activeBusiness?.name}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-xs font-medium text-brand-fg hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />
          New Deal
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-brand" />
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => {
            const stageDeals = deals.filter((d) => d.stageId === stage.id);
            const stageTotal = stageDeals.reduce((sum, d) => sum + Number(d.amount || 0), 0);

            return (
              <div
                key={stage.id}
                className="flex w-72 shrink-0 flex-col rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {stage.name}
                    </h3>
                    <p className="text-[11px] font-medium text-zinc-500 tabular-nums">
                      {formatINR(stageTotal)} · {stage.winProbability}%
                    </p>
                  </div>
                  <span className="rounded-full bg-zinc-200/80 px-2 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {stageDeals.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="rounded-lg border border-zinc-200 bg-white p-3 shadow-2xs dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {deal.title}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-sm font-bold text-brand tabular-nums">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {Number(deal.amount || 0).toLocaleString('en-IN')}
                      </p>
                      {deal.company?.name && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-zinc-500">
                          <Building2 className="h-3 w-3" /> {deal.company.name}
                        </p>
                      )}

                      <div className="mt-3 border-t border-zinc-100 pt-2 dark:border-zinc-900">
                        <select
                          value={deal.stageId}
                          onChange={(e) =>
                            moveDeal.mutate({ id: deal.id, stageId: e.target.value })
                          }
                          className="h-7 w-full rounded border border-zinc-200 bg-zinc-50 px-2 text-[11px] text-zinc-700 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                        >
                          {stages.map((s) => (
                            <option key={s.id} value={s.id}>
                              Move to: {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Create New Deal</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-zinc-400" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createDeal.mutate({
                  title: form.title,
                  amount: Number(form.amount || 0),
                  stageId: form.stageId || undefined,
                });
              }}
              className="space-y-3"
            >
              <input
                required
                placeholder="Deal title * (e.g. Annual SaaS License)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <input
                type="number"
                min="0"
                placeholder="Amount in INR (e.g. 50000)"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <select
                value={form.stageId}
                onChange={(e) => setForm({ ...form, stageId: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <option value="">Default first stage</option>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={createDeal.isPending}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-fg hover:bg-brand-hover"
              >
                {createDeal.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Deal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}