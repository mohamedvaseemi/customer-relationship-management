'use client';

import { GitBranch } from 'lucide-react';

export default function WorkflowsSettingsPage() {
  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <GitBranch className="h-4 w-4 text-brand" />
        Automation &amp; Workflows
      </h2>
      <p className="text-xs text-zinc-500">
        Rule-based lead assignment and automated pipeline triggers will be configurable here in a future release.
      </p>
    </div>
  );
}