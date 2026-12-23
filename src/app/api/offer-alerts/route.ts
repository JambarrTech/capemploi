import { db } from '@/lib/db';
import { json, parseBody, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { z } from 'zod';

const alertSchema = z.object({
  query: z.string().trim().max(160).optional().nullable(),
  city: z.string().trim().max(80).optional().nullable(),
  type: z.enum(['EMPLOI', 'STAGE', 'ALTERNANCE', 'FREELANCE', 'STAGE_VACANCES', 'JOB_ETUDIANT', 'MISSION_FREELANCE_ETUDIANTE']).optional().nullable(),
});

export async function GET(request: Request) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    return json({ alerts: await db().offerAlert.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }) });
  });
}

export async function POST(request: Request) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const data = await parseBody(request, alertSchema);
    const alert = await db().offerAlert.create({ data: { userId: user.id, ...data } });
    return json({ alert }, { status: 201 });
  });
}
