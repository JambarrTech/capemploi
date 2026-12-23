import { db } from '@/lib/db';
import { requireApiSession } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { adminCompanySchema } from '@/lib/validation/schemas';
import { audit } from '@/lib/audit';
import { clientIp } from '@/lib/api/http';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const admin = await requireApiSession(['ADMIN']);
    const { id } = await params;
    const data = await parseBody(request, adminCompanySchema);

    const company = await db().company.findUnique({ where: { id } });
    if (!company) throw new ApiError(404, 'Entreprise introuvable.');

    const updated = await db().company.update({
      where: { id },
      data: {
        status: data.status,
        rejectionReason: data.status === 'REJECTED' ? (data.reason ?? null) : null,
        verifiedAt: data.status === 'VERIFIED' ? new Date() : null,
      },
      select: { id: true, status: true, rejectionReason: true, verifiedAt: true },
    });
    await audit({ actorId: admin.id, action: `company.${data.status.toLowerCase()}`, entityType: 'Company', entityId: id, metadata: { reason: data.reason ?? null }, ip: clientIp(request) });

    return json({ company: updated });
  });
}
