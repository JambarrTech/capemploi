import { db } from '@/lib/db';
import { requireApiSession } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { adminPostSchema } from '@/lib/validation/schemas';
import { audit } from '@/lib/audit';
import { clientIp } from '@/lib/api/http';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const moderator = await requireApiSession(['ADMIN', 'MODERATOR']);
    const { id } = await params;
    const data = await parseBody(request, adminPostSchema);

    const post = await db().post.findUnique({ where: { id } });
    if (!post) throw new ApiError(404, 'Publication introuvable.');

    const updated = await db().post.update({
      where: { id },
      data: {
        status: data.status,
        moderationReason: data.status === 'HIDDEN' ? data.reason : null,
        ...(data.status === 'PUBLISHED' ? { reports: 0 } : {}),
      },
    });
    await audit({ actorId: moderator.id, action: data.status === 'HIDDEN' ? 'post.hidden' : 'post.restored', entityType: 'Post', entityId: id, metadata: { reason: data.reason ?? null }, ip: clientIp(request) });

    return json({ post: updated });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const moderator = await requireApiSession(['ADMIN', 'MODERATOR']);
    const { id } = await params;
    const body = await request.json().catch(() => ({})) as { reason?: unknown };
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
    if (reason.length < 10 || reason.length > 1000) throw new ApiError(422, 'Une justification de 10 à 1000 caractères est obligatoire.');
    const post = await db().post.findUnique({ where: { id }, select: { id: true } });
    if (!post) throw new ApiError(404, 'Publication introuvable.');
    await db().post.delete({ where: { id } });
    await audit({ actorId: moderator.id, action: 'post.deleted.by_moderation', entityType: 'Post', entityId: id, metadata: { reason }, ip: clientIp(request) });
    return json({ ok: true });
  });
}
