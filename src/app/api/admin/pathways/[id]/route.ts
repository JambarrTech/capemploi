import { db } from '@/lib/db';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { pathwayStatusSchema } from '@/lib/validation/schemas';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    await requireApiSession(['ADMIN']);
    const { id } = await params;
    const data = await parseBody(request, pathwayStatusSchema);

    const existing = await db().pathway.findUnique({
      where: { id },
      select: { id: true, status: true, publishedAt: true },
    });
    if (!existing) throw new ApiError(404, 'Parcours introuvable.');

    const pathway = await db().pathway.update({
      where: { id },
      data: {
        status: data.status,
        publishedAt:
          data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED'
            ? new Date()
            : existing.publishedAt,
        ...(data.passingScore !== undefined ? { passingScore: data.passingScore } : {}),
        ...(data.skills !== undefined ? { skills: data.skills } : {}),
      },
      select: { id: true, status: true },
    });

    return json({ pathway });
  });
}
