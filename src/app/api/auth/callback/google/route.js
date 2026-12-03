import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { env } from '@/lib/env';
import { authenticateWithGoogle } from '@/modules/auth/auth.service';
import { setSessionCookie } from '@/server/auth/session';

function getDynamicOrigin(request) {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost || request.headers.get('host');

  if (host) {
    const proto =
      request.headers.get('x-forwarded-proto') ||
      (host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${host}`;
  }

  return request.nextUrl.origin;
}

export async function GET(request) {
  const origin = getDynamicOrigin(request);
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error || !code || !state) {
    return NextResponse.redirect(new URL('/login?error=Google+sign-in+cancelled', origin));
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get('google_oauth_state')?.value;
  cookieStore.delete('google_oauth_state');

  if (!savedState || savedState !== state) {
    return NextResponse.redirect(new URL('/login?error=Invalid+OAuth+state', origin));
  }

  try {
    const redirectUri = `${origin}/api/auth/callback/google`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error('[GOOGLE_TOKEN_ERROR]', {
        status: tokenRes.status,
        redirectUri,
        tokenData,
      });
      throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange Google token');
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.email || !profile.sub) {
      throw new Error('Failed to fetch Google profile');
    }

    const result = await authenticateWithGoogle({
      googleId: profile.sub,
      email: profile.email,
      fullName: profile.name || profile.email.split('@')[0],
      avatarUrl: profile.picture || null,
    });

    await setSessionCookie({
      userId: result.user.id,
      orgId: result.organization.id,
      role: result.role,
    });

    const destination = result.needsOnboarding ? '/onboarding' : '/dashboard';
    return NextResponse.redirect(new URL(destination, origin));
  } catch (err) {
    console.error('[GOOGLE_OAUTH_ERROR]', err);
    return NextResponse.redirect(
      new URL('/login?error=Google+authentication+failed', origin)
    );
  }
}