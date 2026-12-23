import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth/password';
import { requireApiSession } from '@/lib/auth/guards';
import { audit } from '@/lib/audit';
import { clientIp, json, parseBody, runApi } from '@/lib/api/http';
import { adminModeratorCreateSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  return runApi(request, async () => {
    const admin = await requireApiSession(['ADMIN']);
    const data = await parseBody(request, adminModeratorCreateSchema);
    const moderator = await db().user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: await hashPassword(data.password),
        role: 'MODERATOR',
        status: 'ACTIVE',
      },
      select: { id: true, name: true, email: true, role: true, status: true },
    });
    await audit({ actorId: admin.id, action: 'moderator.created', entityType: 'User', entityId: moderator.id, metadata: { role: 'MODERATOR' }, ip: clientIp(request) });
    return json({ moderator }, { status: 201 });
  });
}
