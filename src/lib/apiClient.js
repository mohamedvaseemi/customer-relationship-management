async function getDynamicOrigin() {
  // 1. Browser-la run aana direct-ah relative path ('') podhum.
  // Browser automatically current host & protocol-ku anuppidum.
  if (typeof window !== 'undefined') {
    return '';
  }

  // 2. Server-side (SSR) run aagum bodhu dynamic headers read panrom
  // client bundle-ah poison pannaama runtime-la mattum load aagum
  try {
    const { headers } = await import('next/headers');
    const headerList = await headers();
    const host =
      headerList.get('x-forwarded-host') ||
      headerList.get('host') ||
      'localhost:3000';
    const proto =
      headerList.get('x-forwarded-proto') ||
      (host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${host}`;
  } catch {
    // Fallback if headers() is unavailable
    if (process.env.NEXT_PUBLIC_APP_URL) return `${process.env.NEXT_PUBLIC_APP_URL}`;
    return process.env.NEXT_PUBLIC_APP_URL || `http://localhost:${process.env.PORT || 3000}`;
  }
}

async function apiRequest(url, options = {}) {
  const { body, headers: customHeaders = {}, ...rest } = options;

  let targetUrl = url;

  // Server-side execution-la relative path vandha dynamic origin add panrom
  if (typeof window === 'undefined' && targetUrl.startsWith('/')) {
    const origin = await getDynamicOrigin();
    targetUrl = `${origin}${targetUrl}`;
  }

  const headers = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...customHeaders,
  };

  const response = await fetch(targetUrl, {
    credentials: 'include',
    ...rest,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.data = payload;
    throw error;
  }

  return payload;
}

export const apiClient = {
  get: (url, options) => apiRequest(url, { ...options, method: 'GET' }),
  post: (url, body, options) => apiRequest(url, { ...options, method: 'POST', body }),
  patch: (url, body, options) => apiRequest(url, { ...options, method: 'PATCH', body }),
  put: (url, body, options) => apiRequest(url, { ...options, method: 'PUT', body }),
  delete: (url, options) => apiRequest(url, { ...options, method: 'DELETE' }),
};