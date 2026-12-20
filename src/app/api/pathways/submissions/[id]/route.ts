import { db } from '@/lib/db';
import { ApiError, clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { reviewSubmissionSchema } from '@/lib/validation/schemas';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { id } = await params;
    const user = await requireApiSession(['ADMIN', 'COMPANY']);
    await rateLimit(`pathway:review:${user.id}:${clientIp(request)}`, 60, 60 * 60 * 1000);
    const data = await parseBody(request, reviewSubmissionSchema);

    const progress = await db().stepProgress.findUnique({
      where: { id },
      include: {
        step: { include: { pathway: { select: { id: true, creatorId: true, companyId: true } } } },
        enrollment: { select: { id: true, pathwayId: true, userId: true } },
      },
    });
    if (!progress) throw new ApiError(404, 'Rendu introuvable.');
    if (progress.step.type !== 'PROJECT') {
      throw new ApiError(400, "Ce rendu n'est pas un projet.");
    }

    if (user.role === 'COMPANY') {
      if (user.company?.status !== 'VERIFIED') {
        throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
      }
      const owns =
        progress.step.pathway.companyId === user.company.id ||
        progress.step.pathway.creatorId === user.id;
      if (!owns) {
        throw new ApiError(403, 'Vous ne pouvez pas relire ce projet.');
      }
    }

    const updated = await db().stepProgress.update({
      where: { id },
      data: {
        reviewStatus: data.reviewStatus,
        reviewComment: data.reviewComment ?? null,
        reviewedAt: new Date(),
        completedAt: data.reviewStatus === 'VALIDATED' ? new Date() : null,
      },
      select: { id: true, reviewStatus: true, reviewComment: true, completedAt: true },
    });

    const pathwayId = progress.step.pathway.id;
    if (data.reviewStatus === 'VALIDATED') {
      const [total, done] = await Promise.all([
        db().pathwayStep.count({ where: { pathwayId } }),
        db().stepProgress.count({
          where: { enrollmentId: progress.enrollmentId, completedAt: { not: null } },
        }),
      ]);
      if (total > 0 && done >= total) {
        await db().pathwayEnrollment.update({
          where: { id: progress.enrollmentId },
          data: { status: 'COMPLETED' },
        });
      }
    } else {
      await db().pathwayEnrollment.update({
        where: { id: progress.enrollmentId },
        data: { status: 'ACTIVE' },
      });
    }

    return json({ progress: updated });
  });
}
