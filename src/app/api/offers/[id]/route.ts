import { db } from '@/lib/db';
import { requireVerifiedCompany } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { offerSchema } from '@/lib/validation/schemas';
import { z } from 'zod';
import { audit } from '@/lib/audit';
import { clientIp } from '@/lib/api/http';

const statusSchema = z.object({ status: z.enum(['PUBLISHED', 'CLOSED']) });
const updateSchema = z.union([statusSchema, offerSchema]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { id } = await params;
    const { user, companyId } = await requireVerifiedCompany();
    const data = await parseBody(request, updateSchema);

    const offer = await db().offer.findFirst({ where: { id, companyId } });
    if (!offer) throw new ApiError(404, 'Offre introuvable.');

    const updated = await db().offer.update({
      where: { id },
      data:
        'status' in data
          ? { status: data.status }
          : {
              title: data.title,
              type: data.type,
              city: data.city,
              description: data.description,
              profile: data.profile,
              conditions: data.conditions,
              salary: data.salary,
              duration: data.duration,
              hoursPerWeek: data.hoursPerWeek ?? null,
              remote: data.remote,
              minimumAge: data.minimumAge ?? null,
              studentCharterAccepted: data.studentCharterAccepted,
              deadline: data.deadline ? new Date(`${data.deadline}T23:59:59.000Z`) : null,
            },
    });
    await audit({ actorId: user.id, action: 'offer.updated', entityType: 'Offer', entityId: id, ip: clientIp(request) });

    return json({ offer: updated });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { id } = await params;
    const { user, companyId } = await requireVerifiedCompany();
    const offer = await db().offer.findFirst({ where: { id, companyId }, select: { id: true } });
    if (!offer) throw new ApiError(404, 'Offre introuvable.');
    await db().offer.delete({ where: { id } });
    await audit({ actorId: user.id, action: 'offer.deleted', entityType: 'Offer', entityId: id, ip: clientIp(request) });
    return json({ ok: true });
  });
}
