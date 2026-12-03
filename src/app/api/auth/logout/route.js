import { clearSessionCookie } from '@/server/auth/session';
import { ok, handleApiError } from '@/server/http/apiResponse';

export async function POST() {
  try {
    await clearSessionCookie();
    return ok({ loggedOut: true });
  } catch (error) {
    return handleApiError(error);
  }
}