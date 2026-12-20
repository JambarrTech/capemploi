import { db } from '@/lib/db';
import { ApiError, clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { projectSubmissionSchema } from '@/lib/validation/schemas';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; stepId: string }> },
) {
  return runApi(request, async () => {
    const { id, stepId } = await params;
    const user = await requireApiSession(['CANDIDATE']);
    await rateLimit(`pathway:submit:${user.id}:${clientIp(request)}`, 20, 60 * 60 * 1000);
    const data = await parseBody(request, projectSubmissionSchema);

    const enrollment = await db().pathwayEnrollment.findUnique({
      where: { pathwayId_userId: { pathwayId: id, userId: user.id } },
      select: { id: true },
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
    if (step.type !== 'PROJECT') {
      throw new ApiError(400, "Cette étape n'est pas un projet.");
    }

    const progress = await db().stepProgress.upsert({
      where: { enrollmentId_stepId: { enrollmentId: enrollment.id, stepId } },
      update: {
        submissionUrl: data.submissionUrl ?? null,
        submissionText: data.submissionText ?? null,
        reviewStatus: 'PENDING',
        reviewComment: null,
        reviewedAt: null,
        completedAt: null,
      },
      create: {
        enrollmentId: enrollment.id,
        stepId,
        submissionUrl: data.submissionUrl ?? null,
        submissionText: data.submissionText ?? null,
        reviewStatus: 'PENDING',
      },
      select: { id: true, reviewStatus: true },
    });

    return json({ progress });
  });
}
