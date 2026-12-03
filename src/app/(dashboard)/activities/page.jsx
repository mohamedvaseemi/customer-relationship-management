'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Loader2,
  Phone,
  Mail,
  CheckSquare,
  FileText,
  Users,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import { cn } from '@/lib/utils';

const TYPE_ICONS = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: Users,
  TASK: CheckSquare,
  NOTE: FileText,
};

export default function ActivitiesPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('open');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ type: 'TASK', subject: '', description: '', dueAt: '' });

  const { data: res, isLoading } = useQuery({
    queryKey: ['activities', filter],
    queryFn: () => apiClient.get(`/api/v1/activities?filter=${filter}`),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/api/v1/activities', payload),
    onSuccess: () => {
      toast.success('Activity created');
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setModalOpen(false);
      setForm({ type: 'TASK', subject: '', description: '', dueAt: '' });
    },
    onError: (err) => toast.error(err.message || 'Could not create activity'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, completed }) => apiClient.patch(`/api/v1/activities/${id}`, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/api/v1/activities/${id}`),
    onSuccess: () => {
      toast.success('Activity removed');
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const activities = res?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Activities &amp; Tasks</h2>
          <p className="text-xs text-zinc-500">Track calls, meetings, emails, and follow-ups.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand px-3.5 text-xs font-medium text-brand-fg hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />
          New Activity
        </button>
      </div>

      <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-950">
        {['open', 'completed', 'all'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium capitalize transition',
              filter === tab
                ? 'bg-brand text-brand-fg'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-5 w-5 animate-spin text-brand" />
        </div>
      ) : activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <CheckSquare className="mx-auto h-8 w-8 text-zinc-400" />
          <p className="mt-2 text-sm font-medium">No {filter} activities</p>
          <p className="mt-1 text-xs text-zinc-500">Create a task, call, or meeting reminder.</p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {activities.map((item) => {
            const Icon = TYPE_ICONS[item.type] || CheckSquare;
            const done = Boolean(item.completedAt);
            return (
              <div key={item.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleMutation.mutate({ id: item.id, completed: !done })}
                    className="mt-0.5 text-zinc-400 hover:text-brand"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand-soft-fg">
                        <Icon className="h-3 w-3" /> {item.type}
                      </span>
                      <p className={cn('text-sm font-medium', done && 'line-through opacity-50')}>
                        {item.subject}
                      </p>
                    </div>
                    {item.description && (
                      <p className="mt-1 text-xs text-zinc-500">{item.description}</p>
                    )}
                    {item.dueAt && (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-400">
                        <Calendar className="h-3 w-3" />
                        Due {new Date(item.dueAt).toLocaleDateString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(item.id)}
                  className="rounded p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">New Activity</h3>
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
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <option value="TASK">Task</option>
                <option value="CALL">Call</option>
                <option value="MEETING">Meeting</option>
                <option value="EMAIL">Email</option>
                <option value="NOTE">Note</option>
              </select>
              <input
                required
                placeholder="Subject * (e.g. Follow up with client)"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <textarea
                rows={3}
                placeholder="Notes or agenda..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <input
                type="date"
                value={form.dueAt}
                onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-fg hover:bg-brand-hover"
              >
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Activity
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}