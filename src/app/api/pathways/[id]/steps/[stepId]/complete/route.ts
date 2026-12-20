import { db } from '@/lib/db';
import { ApiError, clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { stepCompleteSchema } from '@/lib/validation/schemas';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; stepId: string }> },
) {
  return runApi(request, async () => {
    const { id, stepId } = await params;
    const user = await requireApiSession(['CANDIDATE']);
    await rateLimit(`pathway:step:${user.id}:${clientIp(request)}`, 60, 60 * 60 * 1000);
    await parseBody(request, stepCompleteSchema);

    const enrollment = await db().pathwayEnrollment.findUnique({
      where: { pathwayId_userId: { pathwayId: id, userId: user.id } },
      select: { id: true, status: true },
    });
    if (!enrollment) {
      throw new ApiError(404, "Vous n'êtes pas inscrit à ce parcours.");
    }

    const step = await db().pathwayStep.findUnique({
      where: { id: stepId },
      select: { id: true, pathwayId: true, type: true },
    });
    if (!step || step.pathwayId !== id) {
      throw new ApiError(404, 'Étape introuvable.');
    }
    if (step.type === 'PROJECT') {
      throw new ApiError(400, 'Cette étape demande un rendu de projet.');
    }

    const progress = await db().stepProgress.upsert({
      where: { enrollmentId_stepId: { enrollmentId: enrollment.id, stepId } },
      update: { completedAt: new Date() },
      create: { enrollmentId: enrollment.id, stepId, completedAt: new Date() },
      select: { id: true, completedAt: true },
    });

    const [total, done] = await Promise.all([
      db().pathwayStep.count({ where: { pathwayId: id } }),
      db().stepProgress.count({
        where: { enrollmentId: enrollment.id, completedAt: { not: null } },
      }),
    ]);
    if (total > 0 && done >= total && enrollment.status !== 'COMPLETED') {
      await db().pathwayEnrollment.update({
        where: { id: enrollment.id },
        data: { status: 'COMPLETED' },
      });
    }

    return json({ progress });
  });
}
