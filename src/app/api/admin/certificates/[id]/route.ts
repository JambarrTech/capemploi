import { db } from '@/lib/db';
import { ApiError, clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { certificateStatusSchema } from '@/lib/validation/schemas';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['ADMIN']);
    const { id } = await params;
    await rateLimit(
      `admin:certificates:${user.id}:${clientIp(request)}`,
      120,
      60 * 60 * 1000,
    );
    const data = await parseBody(request, certificateStatusSchema);

    const existing = await db().certificate.findUnique({
      where: { id },
      select: { id: true, revokedAt: true },
    });
    if (!existing) throw new ApiError(404, 'Certificat introuvable.');

    const certificate = await db().certificate.update({
      where: { id },
      data: {
        status: data.status,
        revokedAt:
          data.status === 'REVOKED' ? (existing.revokedAt ?? new Date()) : null,
      },
      select: {
        id: true,
        code: true,
        score: true,
        skills: true,
        issuedAt: true,
        status: true,
        revokedAt: true,
        userId: true,
        pathwayId: true,
      },
    });

    return json({ certificate });
  });
}
