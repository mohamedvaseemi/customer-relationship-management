'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LifeBuoy, Loader2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { cn } from '@/lib/utils';

const PRIORITY_STYLES = {
  LOW: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  MEDIUM: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  HIGH: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  URGENT: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

export default function TicketsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '', priority: 'MEDIUM' });

  const { data: res, isLoading } = useQuery({
    queryKey: ['tickets', statusFilter],
    queryFn: () => apiClient.get(`/api/v1/tickets?status=${statusFilter}`),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/tickets', payload),
    onSuccess: () => {
      toast.success('Support ticket created');
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      setModalOpen(false);
      setForm({ subject: '', description: '', priority: 'MEDIUM' });
    },
    onError: (err) => toast.error(err.message || 'Could not create ticket'),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => apiClient.patch(`/api/v1/tickets/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      toast.success('Ticket status updated');
    },
  });

  const tickets = res?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Support Tickets</h2>
          <p className="text-xs text-zinc-500">Manage customer issues, priorities, and resolution status.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-xs font-medium text-brand-fg hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </button>
      </div>

      <div className="inline-flex flex-wrap rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-950">
        {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition',
              statusFilter === st
                ? 'bg-brand text-brand-fg'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
            )}
          >
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-5 w-5 animate-spin text-brand" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <LifeBuoy className="mx-auto h-8 w-8 text-zinc-400" />
          <p className="mt-2 text-sm font-medium">No tickets found</p>
          <p className="mt-1 text-xs text-zinc-500">Log a customer support ticket to track SLA progress.</p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.MEDIUM
                    )}
                  >
                    {ticket.priority}
                  </span>
                  <p className="text-sm font-semibold">{ticket.subject}</p>
                </div>
                {ticket.description && (
                  <p className="mt-1 text-xs text-zinc-500">{ticket.description}</p>
                )}
              </div>

              <select
                value={ticket.status}
                onChange={(e) =>
                  updateStatusMutation.mutate({ id: ticket.id, status: e.target.value })
                }
                className="h-8 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-900"
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Create Support Ticket</h3>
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
                placeholder="Ticket subject *"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
                <option value="URGENT">Urgent</option>
              </select>
              <textarea
                rows={3}
                placeholder="Describe the customer issue..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-fg hover:bg-brand-hover"
              >
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Ticket
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}