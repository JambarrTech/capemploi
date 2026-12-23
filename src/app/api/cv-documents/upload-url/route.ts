import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { createCvUpload, validateCvFile } from '@/lib/storage/cv';
import { json, parseBody, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';

const uploadSchema = z.object({ filename: z.string().trim().min(1).max(180), mimeType: z.string(), sizeBytes: z.number().int() });

export async function POST(request: Request) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const input = await parseBody(request, uploadSchema);
    validateCvFile(input);
    const prepared = await createCvUpload(user.id, input.filename);
    const document = await db().cvDocument.create({
      data: { userId: user.id, storageKey: prepared.storageKey, filename: input.filename, mimeType: input.mimeType, sizeBytes: input.sizeBytes, status: 'DRAFT' },
      select: { id: true, filename: true, status: true },
    });
    await audit({ actorId: user.id, action: 'cv.upload.prepared', entityType: 'CvDocument', entityId: document.id });
    return json({ document, upload: prepared }, { status: 201 });
  });
}
