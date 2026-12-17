'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import {
  ArrowRight,
  Bot,
  Building2,
  Check,
  Database,
  FileSpreadsheet,
  FileText,
  Layers,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { NexaLogo } from '@/components/shared/NexaLogo';
import { THEME_PRESETS, useThemePreset } from '@/providers/ThemeProvider';

const CORE_PILLARS = [
  {
    icon: Building2,
    title: 'Multi-Business & Plan Limits',
    description:
      'Switch between connected businesses seamlessly while enforcing database-driven plan limits across Free and Pro tiers.',
  },
  {
    icon: Sparkles,
    title: 'Multi-Provider Nexa AI',
    description:
      'Run OpenAI, Claude, Gemini, Groq, Perplexity, or local Ollama models with live CRM pipeline context and persistent chat history.',
  },
  {
    icon: Mail,
    title: 'One-Click Google Workspace Actions',
    description:
      'Turn AI responses directly into sent Gmail messages, Google Docs proposals, Google Sheets exports, and Calendar events.',
  },
  {
    icon: Database,
    title: 'Dual-Store Architecture',
    description:
      'Structured tenant CRM records in PostgreSQL via Prisma paired with flexible integration and admin workflows.',
  },
  {
    icon: Layers,
    title: 'Synchronized Theme Engine',
    description:
      'Six brand color presets with Light, Dark, and System modes kept consistent across your workspace.',
  },
  {
    icon: ShieldCheck,
    title: 'Tenant-Isolated APIs',
    description:
      'Scoped organization and business context on every route, webhook, and activity log.',
  },
];

const ACTION_BADGES = [
  { icon: Mail, label: 'Send via Gmail' },
  { icon: FileText, label: 'Create in Google Docs' },
  { icon: FileSpreadsheet, label: 'Push to Google Sheets' },
  { icon: Bot, label: 'Local & Cloud AI' },
];

export default function LandingPage() {
  const { theme, setTheme } = useTheme();
  const { preset, setPreset } = useThemePreset();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0">
            <NexaLogo size={34} showText />
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-600 dark:text-zinc-400 md:flex">
            <a href="#features" className="transition hover:text-zinc-950 dark:hover:text-white">
              Features
            </a>
            <a href="#ai-actions" className="transition hover:text-zinc-950 dark:hover:text-white">
              AI &amp; Google Actions
            </a>
            <a href="#plans" className="transition hover:text-zinc-950 dark:hover:text-white">
              Plans
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {mounted && (
              <div className="hidden items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900 sm:flex">
                {THEME_PRESETS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreset(t.id)}
                    title={t.name}
                    aria-label={t.name}
                    className={`h-3.5 w-3.5 rounded-full transition ${
                      preset === t.id
                        ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-900'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: t.swatch }}
                  />
                ))}
                <span className="mx-0.5 h-3.5 w-px bg-zinc-200 dark:bg-zinc-800" />
                <button
                  type="button"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="rounded p-1 text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  title="Toggle Light / Dark mode"
                >
                  <Sun className="h-3.5 w-3.5 dark:hidden" />
                  <Moon className="hidden h-3.5 w-3.5 dark:block" />
                </button>
              </div>
            )}

            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-brand-fg transition hover:bg-brand-hover"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand-soft-fg">
              <Sparkles className="h-3.5 w-3.5" />
              Nexa Signature CRM · Multi-Tenant &amp; AI-Native
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-5xl sm:leading-[1.12]">
              Close deals faster with AI that acts inside your workspace.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
              Manage leads, contacts, accounts, pipelines, activities, and tickets across
              multiple businesses—powered by multi-model AI chat and one-click Google Workspace
              actions.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-xs font-semibold text-brand-fg shadow-xs transition hover:bg-brand-hover sm:text-sm"
              >
                Create Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:text-sm"
              >
                Open Dashboard
              </Link>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {ACTION_BADGES.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  <Icon className="h-3.5 w-3.5 text-brand" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Right Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
                <NexaLogo size={38} showText />
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Live Workspace
                </span>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    “Draft a follow-up email for my newest lead”
                  </p>
                  <p className="mt-1.5 leading-relaxed text-zinc-500">
                    Nexa AI reads your active business pipeline and generates an action card ready
                    to send straight through Gmail.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                    <p className="text-[11px] text-zinc-500">Free Plan Limit</p>
                    <p className="mt-0.5 text-base font-bold tabular-nums">1 Business</p>
                  </div>
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                    <p className="text-[11px] text-zinc-500">Pro Plan Limit</p>
                    <p className="mt-0.5 text-base font-bold text-brand tabular-nums">
                      3 Businesses
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section
        id="features"
        className="scroll-mt-20 border-t border-zinc-200/80 bg-white py-24 dark:border-zinc-800/80 dark:bg-zinc-900/40 sm:py-32"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight">
              Everything your sales &amp; ops team needs
            </h2>
            <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">
              Structured CRM workflows paired with AI assistance and direct workspace integrations.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_PILLARS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-950/70"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-fg">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI & Google Workspace Actions Band */}
      <section
        id="ai-actions"
        className="scroll-mt-20 border-t border-zinc-200/60 py-24 dark:border-zinc-800/60 sm:py-32"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-7 dark:border-zinc-800 dark:bg-zinc-900 sm:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand">
                  Action Blocks
                </span>
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                  Stop copy-pasting AI drafts between tabs
                </h2>
                <p className="text-xs leading-relaxed text-zinc-500 sm:text-sm">
                  Connect OpenAI, Anthropic, Gemini, Groq, Perplexity, or local Ollama—and attach
                  Google Workspace actions so emails, docs, sheets, and calendar events execute
                  directly from chat.
                </p>
              </div>
              <Link
                href="/ai"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-semibold text-brand-fg transition hover:bg-brand-hover"
              >
                Explore Nexa AI
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Plans Overview */}
      <section
        id="plans"
        className="scroll-mt-20 border-t border-zinc-200/60 py-24 dark:border-zinc-800/60 sm:py-32"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10">
            <h2 className="text-2xl font-bold tracking-tight">Simple Tier Limits</h2>
            <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">
              Start free and scale businesses as your operations grow.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Free</p>
                <p className="mt-2 text-3xl font-bold tabular-nums">₹0</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Ideal for getting started with core CRM workflows.
                </p>
                <ul className="mt-5 space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                  {[
                    '1 Connected Business',
                    'Unlimited API Keys',
                    'Leads, Contacts, Deals & Tasks',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/register"
                className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Start Free
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border-2 border-brand bg-white p-6 dark:bg-zinc-900">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand">Pro</p>
                <p className="mt-2 text-3xl font-bold tabular-nums">₹1,499</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Built for multi-business teams using AI &amp; Google Workspace.
                </p>
                <ul className="mt-5 space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                  {[
                    'Up to 3 Connected Businesses',
                    'Unlimited API Keys',
                    'Nexa AI Chat & Google Workspace Actions',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/settings/billing"
                className="mt-6 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand text-xs font-semibold text-brand-fg transition hover:bg-brand-hover"
              >
                Upgrade to Pro
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <NexaLogo size={24} showText />
          <p>Nexa Signature CRM</p>
        </div>
      </footer>
    </div>
  );
}