import { db } from '@/lib/db';
import { requireApiSession } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { adminUserSchema } from '@/lib/validation/schemas';
import { audit } from '@/lib/audit';
import { clientIp } from '@/lib/api/http';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const admin = await requireApiSession(['ADMIN']);
    const { id } = await params;
    const data = await parseBody(request, adminUserSchema);

    if (id === admin.id && data.status === 'SUSPENDED') {
      throw new ApiError(400, 'Vous ne pouvez pas suspendre votre propre compte.');
    }

    const user = await db().user.findUnique({ where: { id } });
    if (!user) throw new ApiError(404, 'Utilisateur introuvable.');

    // An administrator must never be able to lock another administrator out of
    // the platform through the standard account-moderation screen. Privileged
    // account changes belong to an explicit break-glass process.
    if (user.role === 'ADMIN' && data.status === 'SUSPENDED') {
      throw new ApiError(403, 'Un compte administrateur ne peut pas être suspendu depuis cette interface.');
    }

    const updated = await db().user.update({
      where: { id },
      data: { status: data.status },
    });

    if (data.status === 'SUSPENDED') {
      await db().session.deleteMany({ where: { userId: id } });
    }
    await audit({ actorId: admin.id, action: `user.${data.status.toLowerCase()}`, entityType: 'User', entityId: id, ip: clientIp(request) });

    return json({ user: { id: updated.id, status: updated.status } });
  });
}
