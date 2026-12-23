import { db } from '@/lib/db';
import { requireVerifiedCompany } from '@/lib/auth/guards';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { applicationUpdateSchema } from '@/lib/validation/schemas';
import { audit } from '@/lib/audit';
import { clientIp } from '@/lib/api/http';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { id } = await params;
    const { user, companyId } = await requireVerifiedCompany();
    const data = await parseBody(request, applicationUpdateSchema);

    const application = await db().application.findFirst({
      where: { id, offer: { companyId } },
      include: { offer: { select: { title: true } } },
    });

    if (!application) throw new ApiError(404, 'Candidature introuvable.');

    const updated = await db().application.update({
      where: { id },
      data: { status: data.status },
    });

    if (application.status !== data.status) {
      const labels: Record<string, string> = {
        REVIEWING: 'en cours d’examen',
        INTERVIEW: 'retenue pour un entretien',
        HIRED: 'acceptée',
        REJECTED: 'non retenue',
        SENT: 'envoyée',
      };
      await db().notification.create({
        data: {
          userId: application.candidateId,
          kind: 'APPLICATION',
          title: 'Mise à jour de candidature',
          body: `Votre candidature pour « ${application.offer.title} » est ${labels[data.status] ?? data.status}.`,
          href: '/candidat',
        },
      });
    }
    await audit({ actorId: user.id, action: 'application.status.updated', entityType: 'Application', entityId: id, metadata: { status: data.status }, ip: clientIp(request) });

    return json({ application: { ...updated, offer: application.offer } });
  });
}
