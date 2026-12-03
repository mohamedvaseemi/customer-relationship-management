'use client';

import Link from 'next/link';
import { Key, Plug } from 'lucide-react';

export default function ApiKeysSettingsPage() {
  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Key className="h-4 w-4 text-brand" />
            AI Provider Keys &amp; Connectors
          </h2>
          <p className="text-xs text-zinc-500">
            Configure Groq, OpenAI, Gemini, Anthropic, Perplexity, or local Ollama in Integrations.
          </p>
        </div>
        <Link
          href="/integrations"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-semibold text-brand-fg hover:bg-brand-hover"
        >
          <Plug className="h-3.5 w-3.5" />
          Open Integrations
        </Link>
      </div>
    </div>
  );
}