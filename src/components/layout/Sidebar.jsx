'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  Building2,
  Kanban,
  LifeBuoy,
  CheckSquare,
  MessageSquare,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/AuthProvider';
import { NexaLogo } from '../shared/NexaLogo';

const NAV_GROUPS = [
  {
    label: 'CRM',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Leads', href: '/leads', icon: UserPlus },
      { label: 'Contacts', href: '/contacts', icon: Users },
      { label: 'Accounts', href: '/accounts', icon: Building2 },
      { label: 'Deals', href: '/deals', icon: Kanban },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Activities', href: '/activities', icon: CheckSquare },
      { label: 'Tickets', href: '/tickets', icon: LifeBuoy },
      { label: 'Nexa AI', href: '/ai', icon: Sparkles },
      { label: 'Team Chat', href: '/chat', icon: MessageSquare },
      { label: 'Reports', href: '/reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { label: 'Integrations', href: '/integrations', icon: Plug },
      { label: 'Settings', href: '/settings', icon: Settings }
    ],
  },
];

export function Sidebar({ collapsed, onToggle }) {
  const pathname = usePathname();
  const { organization } = useAuth();

  return (
    <aside
      className={cn(
        'flex h-screen flex-col border-r border-zinc-200 bg-white transition-all duration-200 dark:border-zinc-800 dark:bg-zinc-950',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Workspace Header */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-3 dark:border-zinc-800">
        {!collapsed && (
          // <div className="flex items-center gap-2.5 overflow-hidden">
          //   <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand text-xs font-semibold text-brand-fg">
          //     {(organization?.name?.[0] || 'K').toUpperCase()}
          //   </div>
          //   <div className="truncate">
          //     <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          //       {organization?.name || 'Workspace'}
          //     </p>
          //     <p className="text-[11px] uppercase tracking-wider text-zinc-500">
          //       {organization?.plan || 'FREE'} Plan
          //     </p>
          //   </div>
          // </div>
          <NexaLogo showText={true} size={40} />
        )}

        <button
          type="button"
          onClick={onToggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-brand-soft text-brand-soft-fg'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100',
                        collapsed && 'justify-center px-0'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}