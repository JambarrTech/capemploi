import { db } from '@/lib/db';
import type { z } from 'zod';
import { requireVerifiedCompany } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { activitySchema } from '@/lib/validation/schemas';

function activityData(data: z.infer<typeof activitySchema>) {
  return {
    title: data.title,
    type: data.type,
    date: new Date(`${data.date}T09:00:00.000Z`),
    location: data.location,
    capacity: data.capacity ?? null,
    description: data.description,
    organizer: data.organizer,
    deadline: data.deadline ? new Date(`${data.deadline}T23:59:59.000Z`) : null,
    eligibility: data.eligibility,
    prize: data.prize,
    registrationUrl: data.registrationUrl,
    resultsUrl: data.resultsUrl,
  };
}

async function ownedActivity(id: string, companyId: string) {
  const activity = await db().activity.findFirst({ where: { id, companyId }, select: { id: true } });
  if (!activity) throw new ApiError(404, 'Activité introuvable.');
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { companyId } = await requireVerifiedCompany();
    const { id } = await params;
    const data = await parseBody(request, activitySchema);
    await ownedActivity(id, companyId);
    const activity = await db().activity.update({ where: { id }, data: activityData(data) });
    return json({ activity });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { companyId } = await requireVerifiedCompany();
    const { id } = await params;
    await ownedActivity(id, companyId);
    await db().activity.delete({ where: { id } });
    return json({ ok: true });
  });
}
