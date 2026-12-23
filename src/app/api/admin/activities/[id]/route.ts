import { db } from '@/lib/db';
import { requireApiSession } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { adminActivitySchema } from '@/lib/validation/schemas';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    await requireApiSession(['ADMIN']);
    const { id } = await params;
    const data = await parseBody(request, adminActivitySchema);

    const activity = await db().activity.findUnique({ where: { id } });
    if (!activity) throw new ApiError(404, 'Activité introuvable.');

    const updated = await db().activity.update({
      where: { id },
      data: { status: data.status },
    });

    return json({ activity: updated });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    await requireApiSession(['ADMIN']);
    const { id } = await params;
    const activity = await db().activity.findUnique({ where: { id }, select: { id: true } });
    if (!activity) throw new ApiError(404, 'Activité introuvable.');
    await db().activity.delete({ where: { id } });
    return json({ ok: true });
  });
}
