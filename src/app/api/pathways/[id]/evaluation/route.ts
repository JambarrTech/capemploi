import { clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import {
  getEvaluationContext,
  submitEvaluation,
} from '@/lib/certifications/evaluation-service';
import { evaluationSubmitSchema } from '@/lib/validation/schemas';

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(_request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { id } = await params;
    const context = await getEvaluationContext(id, user.id);
    return json(context, { headers: NO_STORE });
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { id } = await params;
    await rateLimit(
      `pathway:evaluation:${user.id}:${clientIp(request)}`,
      30,
      60 * 60 * 1000,
      'Trop de tentatives d’évaluation. Réessayez plus tard.',
    );
    const data = await parseBody(request, evaluationSubmitSchema);
    const result = await submitEvaluation(id, user.id, data.answers);
    return json(result, { status: 201, headers: NO_STORE });
  });
}
