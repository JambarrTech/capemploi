import { db } from '@/lib/db';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { pathwayStatusSchema } from '@/lib/validation/schemas';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['ADMIN', 'COMPANY']);
    const { id } = await params;
    const data = await parseBody(request, pathwayStatusSchema);

    const existing = await db().pathway.findUnique({
      where: { id },
      select: { id: true, creatorId: true, companyId: true, status: true, publishedAt: true },
    });
    if (!existing) throw new ApiError(404, 'Parcours introuvable.');

    if (user.role === 'COMPANY') {
      if (user.company?.status !== 'VERIFIED') {
        throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
      }
      const owns = existing.creatorId === user.id || existing.companyId === user.company.id;
      if (!owns) throw new ApiError(403, 'Vous ne pouvez pas modifier ce parcours.');
      if (data.status === 'PUBLISHED' && user.company.status !== 'VERIFIED') {
        throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
      }
    }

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
