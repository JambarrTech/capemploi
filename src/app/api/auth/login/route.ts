import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/auth/password';
import { createSession, toSessionUser } from '@/lib/auth/session';
import { homeForUser } from '@/lib/auth/types';
import { ApiError, clientIp, isSecureRequest, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { loginSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  return runApi(request, async () => {
    const ip = clientIp(request);
    await rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);

    const data = await parseBody(request, loginSchema);

    const user = await db().user.findUnique({
      where: { email: data.email },
      include: { company: true },
    });

    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
      throw new ApiError(401, 'Adresse e-mail ou mot de passe incorrect.');
    }

    if (user.status !== 'ACTIVE') {
      throw new ApiError(403, 'Ce compte est suspendu. Contactez l’administration.');
    }

    if (data.adminOnly && user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
      throw new ApiError(403, 'Cet espace est réservé aux administrateurs et modérateurs.');
    }

<<<<<<< HEAD
    await createSession(user.id);
=======
    await createSession(user.id, isSecureRequest(request));
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
    const sessionUser = toSessionUser(user);

    const redirectTo = data.adminOnly
      ? '/admin'
      : sessionUser.role === 'ADMIN' || sessionUser.role === 'MODERATOR'
        ? '/'
        : homeForUser(sessionUser);

    return json({
      user: sessionUser,
      redirectTo,
    });
  });
}
