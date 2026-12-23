import { db } from '@/lib/db';
import { ApiError, clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { requireManagedPathway } from '@/lib/certifications/pathway-access';
import { questionSchema } from '@/lib/validation/schemas';

const questionOrderBy = [{ createdAt: 'asc' as const }, { id: 'asc' as const }];

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(_request, async () => {
    const user = await requireApiSession(['ADMIN', 'COMPANY']);
    const { id } = await params;
    await requireManagedPathway(user, id);

    const questions = await db().question.findMany({
      where: { pathwayId: id },
      orderBy: questionOrderBy,
    });

    return json({ questions });
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['ADMIN', 'COMPANY']);
    const { id } = await params;
    await rateLimit(`pathway:questions:create:${user.id}:${clientIp(request)}`, 60, 60 * 60 * 1000);
    await requireManagedPathway(user, id);
    const data = await parseBody(request, questionSchema);

    const question = await db().question.create({
      data: {
        pathwayId: id,
        statement: data.statement,
        options: data.options,
        correctIndex: data.correctIndex,
        explanation: data.explanation,
      },
    });

    if (!question) {
      throw new ApiError(500, 'Impossible de créer la question.');
    }

    return json({ question }, { status: 201 });
  });
}
