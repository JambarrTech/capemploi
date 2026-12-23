import { db } from '@/lib/db';
import { ApiError, json, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE', 'COMPANY', 'ADMIN']);
    const { id } = await params;
    const updated = await db().notification.updateMany({
      where: { id, userId: user.id },
      data: { readAt: new Date() },
    });
    if (!updated.count) throw new ApiError(404, 'Notification introuvable.');
    return json({ ok: true });
  });
}
