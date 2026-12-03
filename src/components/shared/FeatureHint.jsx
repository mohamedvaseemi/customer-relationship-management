'use client';

import { useEffect, useState } from 'react';
import { HelpCircle, Sparkles, X } from 'lucide-react';

export function FeatureHint({
  id,
  title,
  description,
  defaultOpenForNewUser = true,
  align = 'left',
}) {
  const storageKey = `Nexa_hint_dismissed_${id}`;
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    const isDismissed = window.localStorage.getItem(storageKey) === 'true';
    setSeen(isDismissed);
    if (!isDismissed && defaultOpenForNewUser) {
      setOpen(true);
    }
  }, [storageKey, defaultOpenForNewUser]);

  function dismiss() {
    window.localStorage.setItem(storageKey, 'true');
    setSeen(true);
    setOpen(false);
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={title}
        className="relative flex h-5 w-5 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-brand dark:hover:bg-zinc-800"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        {!seen && (
          <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
        )}
      </button>

      {open && (
        <div
          className={`absolute top-7 z-40 w-64 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              {title}
            </div>
            <button
              type="button"
              onClick={dismiss}
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={dismiss}
              className="rounded-md bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand-soft-fg transition hover:opacity-90"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}