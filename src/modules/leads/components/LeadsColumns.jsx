'use client';

import { Trash2 } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function getLeadsColumns({ onDelete, canDelete = false }) {
  return [
    {
      accessorKey: 'firstName',
      header: 'Lead',
      cell: ({ row }) => {
        const { firstName, lastName, email } = row.original;
        const fullName = `${firstName} ${lastName || ''}`.trim();
        return (
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">{fullName}</p>
            <p className="text-xs text-zinc-500">{email || 'No email'}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: ({ row }) => (
        <span className="tabular-nums text-xs text-zinc-600 dark:text-zinc-400">
          {row.original.phone || '—'}
        </span>
      ),
    },
    {
      accessorKey: 'lifecycleStage',
      header: 'Stage',
      cell: ({ row }) => <StatusBadge status={row.original.lifecycleStage} />,
    },
    {
      accessorKey: 'leadSource',
      header: 'Source',
      cell: ({ row }) => (
        <span className="text-xs text-zinc-600 dark:text-zinc-400">
          {(row.original.leadSource || 'MANUAL').replace('_', ' ')}
        </span>
      ),
    },
    {
      accessorKey: 'tags',
      header: 'Tags',
      cell: ({ row }) => {
        const tags = row.original.tags || [];
        if (!tags.length) return <span className="text-xs text-zinc-400">—</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {tag}
              </span>
            ))}
            {tags.length > 2 && (
              <span className="text-[11px] text-zinc-400">+{tags.length - 2}</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: ({ row }) => (
        <span className="tabular-nums text-xs text-zinc-500">
          {new Date(row.original.createdAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        if (!canDelete) return null;
        return (
          <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => onDelete(row.original)}
              title="Delete lead"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      },
    },
  ];
}