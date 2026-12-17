import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { QueryProvider } from '@/providers/QueryProvider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL
  ),
  title: 'Nexa Signature — Next-Gen Multi-Tenant AI CRM',
  description:
    'Enterprise-grade multi-region CRM workspace powered by Aiven PostgreSQL, custom JWT, and real-time AI copilot.',
  openGraph: {
    title: 'Nexa Signature — Next-Gen Multi-Tenant AI CRM',
    description:
      'Enterprise-grade CRM workspace with isolated regional PostgreSQL clusters and automated AI telemetry.',
    url: 'https://nexa-signature.vercel.app',
    siteName: 'Nexa Signature CRM',
    images: [
      {
        url: '/banner.png',
        width: 1200,
        height: 630,
        alt: 'Nexa Signature CRM Workspace Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nexa Signature — Next-Gen Multi-Tenant AI CRM',
    description:
      'Enterprise-grade CRM workspace with isolated regional PostgreSQL clusters and automated AI telemetry.',
    images: ['/banner.png'],
  },
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={inter.variable}>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <QueryProvider>
            {children}
            <Toaster richColors position="bottom-right" />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}