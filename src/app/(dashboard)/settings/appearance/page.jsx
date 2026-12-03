'use client';

import { ThemeSwitcher } from '@/components/shared/ThemeSwitcher';

export default function AppearanceSettingsPage() {
  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Theme &amp; Brand Palette
        </h2>
        <p className="text-xs text-zinc-500">
          Choose your display mode and accent color preset.
        </p>
      </div>

      <div className="pt-2">
        <ThemeSwitcher />
      </div>
    </div>
  );
}