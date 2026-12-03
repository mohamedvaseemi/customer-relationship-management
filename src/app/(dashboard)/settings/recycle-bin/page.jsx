'use client';

import { Trash2 } from 'lucide-react';

export default function RecycleBinPage() {
  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <Trash2 className="h-4 w-4 text-brand" />
        Recycle Bin
      </h2>
      <p className="text-xs text-zinc-500">
        Deleted records will appear here once soft-delete retention is enabled.
      </p>
    </div>
  );
}