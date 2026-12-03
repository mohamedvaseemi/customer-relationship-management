'use client';

import { Plug } from 'lucide-react';

const TILE_CLASS =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-2xs ring-1 ring-zinc-200/90 dark:ring-zinc-700/80';

export function BrandLogo({ id }) {
  switch (id) {
    case 'openai':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#10a37f]" aria-hidden="true">
            <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9 5.98 5.98 0 0 0 4.5 2.01 6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.73-7.07ZM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5ZM3.6 18.3a4.47 4.47 0 0 1-.54-3.01l.14.08 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06l-4.84 2.79a4.5 4.5 0 0 1-6.13-1.64ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.86-5.84-3.37 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.68a.79.79 0 0 0-.4-.68Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.69ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.8.8 0 0 0-.4.68v6.72Zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
          </svg>
        </div>
      );

    case 'anthropic':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#D97757]" aria-hidden="true">
            <path d="M13.83 4h2.9l5.27 16h-2.97l-1.08-3.45h-4.78L12.1 20H9.14l4.69-16Zm-.03 10.1h3.38l-1.69-5.43-1.69 5.43ZM7.27 4h2.9L4.9 20H2l5.27-16Z" />
          </svg>
        </div>
      );

    case 'google_ai':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <defs>
              <linearGradient id="nexaGeminiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1A73E8" />
                <stop offset="50%" stopColor="#8E6CEF" />
                <stop offset="100%" stopColor="#E35D6A" />
              </linearGradient>
            </defs>
            <path
              fill="url(#nexaGeminiGrad)"
              d="M12 1.5c.4 5.7 4.8 10.1 10.5 10.5-5.7.4-10.1 4.8-10.5 10.5-.4-5.7-4.8-10.1-10.5-10.5C7.2 11.6 11.6 7.2 12 1.5Z"
            />
          </svg>
        </div>
      );

    case 'groq':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" fill="none" stroke="#F55036" strokeWidth="2.8" />
            <path d="M12 12h6.5v3.2A7 7 0 0 1 12 19" fill="none" stroke="#F55036" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'perplexity':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#20808D" strokeWidth="1.9" aria-hidden="true">
            <path d="M12 2.5v19M5 7l7 5 7-5M5 17l7-5 7 5M5 7v10M19 7v10M7.5 3.5 12 7l4.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );

    case 'ollama':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path
              fill="#18181b"
              d="M7.5 2.5c-.9 0-1.6.7-1.6 1.6v4.6C4.4 9.7 3.5 11.4 3.5 13.5V19a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-5.5c0-2.1-.9-3.8-2.4-4.8V4.1c0-.9-.7-1.6-1.6-1.6s-1.6.7-1.6 1.6V7.5h-5.8V4.1c0-.9-.7-1.6-1.6-1.6Z"
            />
            <circle cx="9.2" cy="13.8" r="1.35" fill="#ffffff" />
            <circle cx="14.8" cy="13.8" r="1.35" fill="#ffffff" />
            <ellipse cx="12" cy="16.8" rx="2.1" ry="1.2" fill="#ffffff" />
          </svg>
        </div>
      );

    case 'google_sheets':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path fill="#0F9D58" d="M6 2h8.5L20 7.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
            <path fill="#87CEAC" d="M14.5 2v5.5H20L14.5 2Z" />
            <path fill="#ffffff" d="M7.5 11h9v1.6h-9V11Zm0 3h9v1.6h-9V14Zm0 3h9v1.6h-9V17Zm3.7-6h1.6v7.6h-1.6V11Z" />
          </svg>
        </div>
      );

    case 'ms_excel':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <rect x="8" y="3" width="13" height="18" rx="2" fill="#21A366" />
            <rect x="8" y="12" width="13" height="9" rx="1" fill="#107C41" />
            <rect x="3" y="6" width="11" height="12" rx="1.8" fill="#185C37" />
            <path fill="#ffffff" d="M6.2 9.2h1.6l1.1 2 1.1-2h1.6l-1.9 2.9 2 3.1h-1.7l-1.1-2.1-1.2 2.1H6.1l2-3.1-1.9-2.9Z" />
          </svg>
        </div>
      );

    case 'power_bi':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <rect x="14.5" y="3" width="5" height="18" rx="1.2" fill="#E6AD10" />
            <rect x="9.5" y="7.5" width="5" height="13.5" rx="1.2" fill="#F2C811" />
            <rect x="4.5" y="12" width="5" height="9" rx="1.2" fill="#F9E589" />
          </svg>
        </div>
      );

    case 'libreoffice_cloud':
      return (
        <div className={TILE_CLASS}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path fill="#18A303" d="M5 2h8.5L19 7.5V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
            <path fill="#ffffff" d="M5.5 4.2v15.6h11V9L11.8 4.2H5.5Z" />
            <path fill="#18A303" d="M15.2 2H19v3.8L15.2 2Z" />
            <path fill="#18A303" d="M7.5 11.5h7v1.5h-7v-1.5Zm0 3h7V16h-7v-1.5Z" />
          </svg>
        </div>
      );

    default:
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-fg">
          <Plug className="h-5 w-5" />
        </div>
      );
  }
}