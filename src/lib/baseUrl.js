import { headers } from 'next/headers';

/**
 * Returns the exact origin the user is currently accessing.
 * - On client: uses `window.location.origin`
 * - On server (with request passed): extracts from `request.headers`
 * - On server (without request passed): extracts via Next.js `headers()`
 *
 * @param {Request} [request] - Optional incoming NextRequest / Request
 * @returns {string} Fully qualified origin (e.g., 'http://localhost:3000' or 'https://nexa-crm.vercel.app')
 */
export function getDynamicBaseUrl(request) {
  // 1. Client-Side: Always read directly from active browser window
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  // 2. Server-Side with explicit Request passed
  if (request) {
    const proto =
      request.headers.get('x-forwarded-proto') ||
      (request.url.startsWith('https') ? 'https' : 'http');
    const host =
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      'localhost:3000';
    return `${proto}://${host}`;
  }

  // 3. Server-Side inside App Router Server Components / Actions
  try {
    const headerList = headers();
    const host =
      headerList.get('x-forwarded-host') ||
      headerList.get('host') ||
      'localhost:3000';
    const proto =
      headerList.get('x-forwarded-proto') ||
      (host.includes('localhost') ? 'http' : 'https');
    return `${proto}://${host}`;
  } catch {
    return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  }
}