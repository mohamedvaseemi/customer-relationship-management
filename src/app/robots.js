export default function robots() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_APP_URL || 'https://nexa-signature.vercel.app'
  ).replace(/\/+$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/login', '/register'],
        disallow: ['/api/', '/dashboard/', '/settings/', '/onboarding/', '/ai/', '/leads/', '/deals/'],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'],
        allow: ['/', '/llms.txt'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}