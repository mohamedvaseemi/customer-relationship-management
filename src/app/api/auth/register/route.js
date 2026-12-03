import { registerSchema } from '@/modules/auth/auth.schema';
import { registerUser } from '@/modules/auth/auth.service';
import { setSessionCookie } from '@/server/auth/session';
import { created, handleApiError } from '@/server/http/apiResponse';

export async function POST(request) {
  try {
    const body = await request.json();
    const input = registerSchema.parse(body);

    const result = await registerUser(input);

    await setSessionCookie({
      userId: result.user.id,
      orgId: result.organization.id,
      role: result.role,
    });

    return created(result);
  } catch (error) {
    return handleApiError(error);
  }
}