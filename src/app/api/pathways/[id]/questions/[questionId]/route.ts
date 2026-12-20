import { db } from '@/lib/db';
import { ApiError, clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { requireManagedPathway } from '@/lib/certifications/pathway-access';
import { questionSchema } from '@/lib/validation/schemas';

async function assertQuestionInPathway(pathwayId: string, questionId: string): Promise<void> {
  const existing = await db().question.findFirst({
    where: { id: questionId, pathwayId },
    select: { id: true },
  });
  if (!existing) throw new ApiError(404, 'Question introuvable.');
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> },
) {
  return runApi(request, async () => {
    const user = await requireApiSession(['ADMIN', 'COMPANY']);
    const { id, questionId } = await params;
    await rateLimit(`pathway:questions:update:${user.id}:${clientIp(request)}`, 120, 60 * 60 * 1000);
    await requireManagedPathway(user, id);
    await assertQuestionInPathway(id, questionId);
    const data = await parseBody(request, questionSchema);

    const question = await db().question.update({
      where: { id: questionId },
      data: {
        statement: data.statement,
        options: data.options,
        correctIndex: data.correctIndex,
        explanation: data.explanation,
      },
    });

    return json({ question });
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> },
) {
  return runApi(request, async () => {
    const user = await requireApiSession(['ADMIN', 'COMPANY']);
    const { id, questionId } = await params;
    await rateLimit(`pathway:questions:delete:${user.id}:${clientIp(request)}`, 120, 60 * 60 * 1000);
    await requireManagedPathway(user, id);
    await assertQuestionInPathway(id, questionId);

    await db().question.delete({ where: { id: questionId } });

    return json({ deleted: true });
  });
}
