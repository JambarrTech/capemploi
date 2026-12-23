import { db } from '@/lib/db';
import { requireApiSession } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { postSchema } from '@/lib/validation/schemas';
import { audit } from '@/lib/audit';
import { clientIp } from '@/lib/api/http';

async function requireOwnPost(id: string, userId: string) {
  const post = await db().post.findFirst({ where: { id, authorId: userId } });
  if (!post) throw new ApiError(404, 'Publication introuvable.');
  return post;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE', 'COMPANY']);
    const { id } = await params;
    const data = await parseBody(request, postSchema);
    await requireOwnPost(id, user.id);

    const post = await db().post.update({
      where: { id },
      data: { category: data.category, title: data.title, content: data.content },
    });
    await audit({ actorId: user.id, action: 'post.updated', entityType: 'Post', entityId: id, ip: clientIp(request) });
    return json({ post });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE', 'COMPANY']);
    const { id } = await params;
    await requireOwnPost(id, user.id);
    await db().post.delete({ where: { id } });
    await audit({ actorId: user.id, action: 'post.deleted', entityType: 'Post', entityId: id, ip: clientIp(request) });
    return json({ ok: true });
  });
}
