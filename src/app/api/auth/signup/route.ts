import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth/password';
import { createSession, toSessionUser } from '@/lib/auth/session';
import { homeForUser } from '@/lib/auth/types';
import { ApiError, clientIp, isSecureRequest, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { signupSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  return runApi(request, async () => {
    const ip = clientIp(request);
    await rateLimit(`signup:${ip}`, 5, 15 * 60 * 1000);

    const data = await parseBody(request, signupSchema);

    const existing = await db().user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new ApiError(409, 'Un compte existe déjà avec cette adresse e-mail.');
    }

    const passwordHash = await hashPassword(data.password);

    if (data.role === 'CANDIDATE') {
      const user = await db().user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash,
          phone: data.phone,
          city: data.city,
          schoolName: data.schoolName,
          studyLevel: data.studyLevel,
          studyField: data.studyField,
          graduationYear: data.graduationYear,
          role: 'CANDIDATE',
        },
        include: { company: true },
      });

<<<<<<< HEAD
      await createSession(user.id);
=======
      await createSession(user.id, isSecureRequest(request));
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
      const sessionUser = toSessionUser(user);

      return json({ user: sessionUser, redirectTo: homeForUser(sessionUser) }, { status: 201 });
    }

    const user = await db().user.create({
      data: {
        name: data.contactName ?? data.companyName,
        email: data.email,
        passwordHash,
        phone: data.phone,
        city: data.city,
        role: 'COMPANY',
        company: {
          create: {
            name: data.companyName,
            ninea: data.ninea,
            rccm: data.rccm,
            sector: data.sector,
            city: data.city,
            phone: data.companyPhone,
            status: 'PENDING',
          },
        },
      },
      include: { company: true },
    });

<<<<<<< HEAD
    await createSession(user.id);
=======
    await createSession(user.id, isSecureRequest(request));
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
    const sessionUser = toSessionUser(user);

    return json(
      {
        user: sessionUser,
        redirectTo: homeForUser(sessionUser),
        message: 'Votre compte entreprise est en attente de validation.',
      },
      { status: 201 },
    );
  });
}
