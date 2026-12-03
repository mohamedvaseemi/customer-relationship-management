'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Kanban, Palette, Plug, Sparkles, UserPlus, X } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';

const FEATURES = [
  {
    icon: UserPlus,
    title: 'Leads & Smart Sorting',
    desc: 'Capture, filter, and sort contacts right from the header.',
  },
  {
    icon: Plug,
    title: 'AI, BI & Custom App Connectors',
    desc: 'Connect OpenAI/Gemini, Sheets/Excel, or link your own SaaS/E-Commerce app.',
  },
  {
    icon: Kanban,
    title: 'Sales Pipeline & KPIs',
    desc: 'Track revenue stages and team activity in real time.',
  },
  {
    icon: Palette,
    title: '6 Enterprise Themes',
    desc: 'Switch between Light/Dark and 6 color presets anytime from the top bar.',
  },
];

export function WelcomeModal() {
  const { user, organization } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const flag = window.localStorage.getItem('Nexa_show_welcome');
    if (flag === 'true') {
      setOpen(true);
    }
  }, []);

  function handleClose() {
    window.localStorage.removeItem('Nexa_show_welcome');
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-soft-fg">
            <Sparkles className="h-3.5 w-3.5" />
            Workspace Ready
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-4 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Welcome to {organization?.name || 'Nexa'}, {user?.fullName?.split(' ')[0]}!
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          Your workspace is verified and ready. Here is what you can explore right away—look out
          for the small glowing tip icons next to controls as you navigate.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand-soft-fg">
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <p className="mt-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {f.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <Link
            href="/integrations"
            onClick={handleClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <Plug className="h-3.5 w-3.5" />
            Explore Connectors
          </Link>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-brand-fg hover:bg-brand-hover"
          >
            Get Started
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}