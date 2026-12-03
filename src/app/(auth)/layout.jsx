import Link from 'next/link';
import { ShieldCheck, Sparkles, TrendingUp, Users } from 'lucide-react';
import { NexaLogo } from '@/components/shared/NexaLogo';

const PREVIEW_DEALS = [
  { company: 'Razorstack Pvt Ltd', stage: 'Negotiation', amount: '₹4,80,000', prob: '85%' },
  { company: 'FinBridge India', stage: 'Proposal Sent', amount: '₹2,40,000', prob: '60%' },
  { company: 'CloudScale Ops', stage: 'Qualified', amount: '₹1,65,000', prob: '30%' },
];

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen w-full bg-white dark:bg-zinc-950 lg:grid-cols-12">
      {/* Left Brand & Product Showcase Panel */}
      <div className="relative hidden overflow-hidden border-r border-zinc-200/80 bg-zinc-950 p-10 text-zinc-100 dark:border-zinc-800/80 lg:col-span-6 lg:flex lg:flex-col lg:justify-between xl:col-span-7 xl:p-14">
        {/* Subtle Architectural Grid + Ambient Glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #3f3f46 1px, transparent 1px), linear-gradient(to bottom, #3f3f46 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

        {/* Brand Mark */}
        <Link href="/" className="relative z-10 inline-flex items-center gap-2.5">
          <NexaLogo />
        </Link>

        {/* Center Hero + Live Pipeline Preview Card */}
        <div className="relative z-10 my-auto max-w-xl py-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            Built for high-velocity sales &amp; support teams
          </div>

          <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
            Every lead, deal, and ticket in one unified workspace.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Multi-tenant architecture with real-time pipeline visibility, custom API lead capture,
            and role-based access control out of the box.
          </p>

          {/* Mini Enterprise Preview Card */}
          <div className="mt-8 rounded-xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
              <div>
                <p className="text-xs font-medium text-zinc-400">Active Pipeline Value</p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight text-white tabular-nums">
                  ₹8,85,000
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20">
                <TrendingUp className="h-3.5 w-3.5" />
                +24.8% this month
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {PREVIEW_DEALS.map((deal) => (
                <div
                  key={deal.company}
                  className="flex items-center justify-between rounded-lg border border-zinc-800/70 bg-zinc-950/60 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-medium text-zinc-100">{deal.company}</p>
                    <p className="text-[11px] text-zinc-500">{deal.stage}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-zinc-100 tabular-nums">{deal.amount}</p>
                    <p className="text-[11px] text-indigo-400 tabular-nums">{deal.prob} win prob</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security & Trust Footer */}
        <div className="relative z-10 flex items-center gap-6 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-zinc-400" />
            Argon2id + Tenant Isolation
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-zinc-400" />
            Role-Based Access Control
          </span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 xl:col-span-5">
        <div className="mx-auto w-full max-w-[400px]">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              K
            </div>
            <span className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Nexa
            </span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}