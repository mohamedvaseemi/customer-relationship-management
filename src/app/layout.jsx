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

const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://nexa-signature.vercel.app'
).replace(/\/+$/, '');

export const metadata = {
  metadataBase: new URL(SITE_URL),
  verification: { google: 'bIDVQbh4LIutujB4xgfkkuc5j6nCSFrgisTkDb-wSFY' },
  title: {
    default: 'Nexa Signature — Multi-Tenant AI CRM & Multi-Region Workspace',
    template: '%s | Nexa Signature CRM',
  },
  description:
    'Nexa Signature is an enterprise multi-tenant AI CRM with isolated AP, EU, and US PostgreSQL clusters, custom JWT security, PayU billing, and one-click Google Workspace actions.',
  keywords: [
    'Nexa Signature',
    'Nexa Signature CRM',
    'Multi-Tenant AI CRM',
    'Multi-Region CRM PostgreSQL',
    'AI Sales Copilot CRM',
    'SaaS CRM India',
    'Google Workspace CRM Integration',
  ],
  authors: [{ name: 'Mohamed Vaseem', url: SITE_URL }],
  creator: 'Nexa Signature',
  publisher: 'Nexa Signature',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Nexa Signature — Multi-Tenant AI CRM & Multi-Region Workspace',
    description:
      'Manage leads, deals, tickets, and multi-business pipelines with isolated AP/EU/US PostgreSQL data residency and built-in AI copilot.',
    url: SITE_URL,
    siteName: 'Nexa Signature',
    images: [
      {
        url: '/banner.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Nexa Signature Multi-Tenant AI CRM Dashboard',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nexa Signature — Multi-Tenant AI CRM',
    description:
      'Multi-region SaaS CRM powered by isolated PostgreSQL clusters, custom JWT security, and AI copilot.',
    images: ['/banner.png'],
  },
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: 'Nexa Signature',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'Customer Relationship Management (CRM)',
      operatingSystem: 'Web',
      url: SITE_URL,
      image: `${SITE_URL}/banner.png`,
      description:
        'Enterprise multi-tenant AI CRM offering isolated regional PostgreSQL databases (AP, EU, US), multi-business switching, AI sales copilot, and Google Workspace automation.',
      offers: [
        {
          '@type': 'Offer',
          name: 'Free Plan',
          price: '0',
          priceCurrency: 'INR',
          description: '1 Connected Business, Unlimited API Keys, Leads, Contacts, Deals & Tasks',
        },
        {
          '@type': 'Offer',
          name: 'Pro Plan',
          price: '1499',
          priceCurrency: 'INR',
          description: 'Up to 3 Connected Businesses, Nexa AI Copilot & Google Workspace Actions',
        },
      ],
      featureList: [
        'Multi-Tenant Workspace Isolation',
        'Multi-Region PostgreSQL Data Residency (AP, EU, US)',
        'AI Sales & Support Copilot',
        'One-Click Gmail, Google Docs, Sheets & Calendar Actions',
        'Custom JWT & Role-Based Access Control',
      ],
    },
    {
      '@type': 'Organization',
      name: 'Nexa Signature',
      url: SITE_URL,
      logo: `${SITE_URL}/nexa-logo.png`,
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Nexa Signature CRM?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Nexa Signature is a multi-tenant, AI-native Customer Relationship Management platform that lets teams manage leads, deals, accounts, tickets, and multiple businesses with regional PostgreSQL data residency across AP, EU, and US.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does Nexa Signature handle multi-region data residency?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Nexa Signature routes each organization dynamically to isolated PostgreSQL clusters in Asia-Pacific (AP), Europe (EU), or North America (US) using custom JWT session metadata.',
          },
        },
        {
          '@type': 'Question',
          name: 'How much does Nexa Signature cost?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Nexa Signature offers a Free tier at ₹0/month for 1 business and a Pro tier at ₹1,499 for up to 3 connected businesses with AI Copilot and Google Workspace actions.',
          },
        },
      ],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={inter.variable}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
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