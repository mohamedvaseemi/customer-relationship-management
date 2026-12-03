'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CreditCard,
  GitBranch,
  Key,
  Layers,
  Link2,
  Palette,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SETTINGS_NAV = [
  { href: '/settings', label: 'General', icon: Settings, exact: true },
  { href: '/settings/team', label: 'Team', icon: Users },
  { href: '/settings/modules', label: 'Modules', icon: Layers },
  { href: '/settings/workflows', label: 'Workflows', icon: GitBranch },
  { href: '/settings/api-keys', label: 'API Keys', icon: Key },
  { href: '/settings/connection', label: 'Connection', icon: Link2 },
  { href: '/settings/appearance', label: 'Appearance', icon: Palette },
  // { href: '/settings/billing', label: 'Billing & Plan', icon: CreditCard },
  { href: '/settings/recycle-bin', label: 'Recycle Bin', icon: Trash2 },
];

export default function SettingsLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Settings</h1>
        <p className="text-xs text-zinc-500">
          Manage your workspace profile, team, modules, integrations, and billing.
        </p>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <nav className="flex gap-1 overflow-x-auto md:flex-col">
            {SETTINGS_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'inline-flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition',
                    isActive
                      ? 'bg-brand-soft text-brand-soft-fg'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}