'use client';

import Image from 'next/image';

export function NexaLogo({ showText = true, size = 32 }) {
  return (
    <div className="flex items-center gap-2.5 overflow-hidden">
      <Image
        src="/nexa-logo.png"
        alt="Nexa Signature"
        width={size}
        height={size}
        priority
        className="shrink-0 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/15"
      />
      {showText && (
        <div className="truncate">
          <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100 tracking-[0.18em]">
            NEXA
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            Signature CRM
          </p>
        </div>
      )}
    </div>
  );
}