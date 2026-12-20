import { db } from '@/lib/db';
import { ApiError, clientIp, json, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { id } = await params;
    const user = await requireApiSession(['CANDIDATE']);
    await rateLimit(`pathway:enroll:${user.id}:${clientIp(request)}`, 20, 60 * 60 * 1000);

    const pathway = await db().pathway.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!pathway || pathway.status !== 'PUBLISHED') {
      throw new ApiError(404, 'Ce parcours n’est pas disponible.');
    }

    const existing = await db().pathwayEnrollment.findUnique({
      where: { pathwayId_userId: { pathwayId: id, userId: user.id } },
      select: { id: true },
    });
    if (existing) {
      throw new ApiError(409, 'Vous êtes déjà inscrit à ce parcours.');
    }

    const enrollment = await db().pathwayEnrollment.create({
      data: { pathwayId: id, userId: user.id, status: 'ACTIVE' },
      select: { id: true },
    });

    return json({ enrollment }, { status: 201 });
  });
}
