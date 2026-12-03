'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { WelcomeModal } from '@/components/shared/WelcomeModal';

export function AppShell({ children }) {
  const router = useRouter();
  const { organization, isLoading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const needsOnboarding = organization?.settings?.onboardingCompleted === false;

  useEffect(() => {
    if (!isLoading && needsOnboarding) {
      router.replace('/onboarding');
    }
  }, [isLoading, needsOnboarding, router]);

  if (needsOnboarding) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-2 bg-zinc-50 text-zinc-500 dark:bg-zinc-950">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
        <span className="text-xs font-medium">Redirecting to workspace setup...</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <WelcomeModal/>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}