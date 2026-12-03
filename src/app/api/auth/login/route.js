import { loginSchema } from '@/modules/auth/auth.schema';
import { loginUser } from '@/modules/auth/auth.service';
import { setSessionCookie } from '@/server/auth/session';
import { ok, handleApiError } from '@/server/http/apiResponse';

export async function POST(request) {
  try {
    const body = await request.json();
    const input = loginSchema.parse(body);

    const result = await loginUser(input);

    await setSessionCookie({
      userId: result.user.id,
      orgId: result.organization.id,
      role: result.role,
    });

    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}