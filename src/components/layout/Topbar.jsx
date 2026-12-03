'use client';

import { usePathname } from 'next/navigation';
import { LogOut, Search } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { ThemeSwitcher } from '@/components/shared/ThemeSwitcher';

function formatBreadcrumb(pathname) {
  const segment = pathname.split('/').filter(Boolean)[0] || 'dashboard';
  return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
}

export function Topbar() {
  const pathname = usePathname();
  const { user, role, logout, organization } = useAuth();

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-3">
        <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {formatBreadcrumb(pathname)}
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Global Search Trigger */}
        <button
          type="button"
          className="hidden h-8 w-56 items-center justify-between rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-500 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 sm:flex"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search...
          </span>
          <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800">
            ⌘K
          </kbd>
        </button>

        {/* Multi-Theme & Appearance Switcher */}
        <ThemeSwitcher />

        <div className="mx-1 h-5 w-px bg-zinc-200 dark:bg-zinc-800" />

        {/* User Info + Sign Out */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand text-xs font-semibold text-brand-fg">
              {(organization?.name?.[0] || 'K').toUpperCase()}
            </div>
            <div className="truncate">
              <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {organization?.name || 'Workspace'}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                {organization?.plan || 'FREE'} Plan
              </p>
            </div>
          </div>
          {/* <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-medium text-brand-fg">
            {initials}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-xs font-medium leading-none text-zinc-900 dark:text-zinc-100">
              {user?.fullName || 'Loading...'}
            </p>
            <p className="mt-0.5 text-[11px] leading-none text-zinc-500">{role || ''}</p>
          </div> */}
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-red-600 dark:hover:bg-zinc-900"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}