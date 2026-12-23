import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { createCvDownload, removeCv } from '@/lib/storage/cv';
import { ApiError, json, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';

async function ownDocument(id: string, userId: string) {
  const document = await db().cvDocument.findFirst({ where: { id, userId } });
  if (!document) throw new ApiError(404, 'Document introuvable.');
  return document;
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { id } = await params;
    const document = await ownDocument(id, user.id);
    const url = await createCvDownload(document.storageKey);
    await audit({ actorId: user.id, action: 'cv.download.signed', entityType: 'CvDocument', entityId: id });
    return json({ url });
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { id } = await params;
    await ownDocument(id, user.id);
    const document = await db().cvDocument.update({ where: { id }, data: { status: 'ACTIVE' } });
    await audit({ actorId: user.id, action: 'cv.upload.completed', entityType: 'CvDocument', entityId: id });
    return json({ document });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { id } = await params;
    const document = await ownDocument(id, user.id);
    await removeCv(document.storageKey);
    await db().cvDocument.delete({ where: { id } });
    await audit({ actorId: user.id, action: 'cv.deleted', entityType: 'CvDocument', entityId: id });
    return json({ ok: true });
  });
}
