import { db } from '@/lib/db';
import { ApiError, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { buildCertificatePdf } from '@/lib/certifications/pdf';
import { routes } from '@/lib/routes';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession();
    const { id } = await params;

    const certificate = await db().certificate.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        score: true,
        skills: true,
        issuedAt: true,
        status: true,
        userId: true,
        user: { select: { name: true } },
        pathway: {
          select: {
            title: true,
            company: { select: { name: true } },
          },
        },
      },
    });
    if (!certificate) throw new ApiError(404, 'Certificat introuvable.');
    if (certificate.userId !== user.id && user.role !== 'ADMIN') {
      throw new ApiError(403, "Vous n'avez pas accès à ce certificat.");
    }
    if (certificate.status !== 'VALID') {
      throw new ApiError(409, 'Ce certificat a été révoqué et ne peut plus être téléchargé.');
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') ?? new URL(request.url).origin;
    const pdfBytes = await buildCertificatePdf({
      code: certificate.code,
      holderName: certificate.user.name,
      pathwayTitle: certificate.pathway.title,
      skills: certificate.skills,
      score: certificate.score,
      issuedAt: certificate.issuedAt,
      companyName: certificate.pathway.company?.name ?? null,
      verificationUrl: `${baseUrl}${routes.verification(certificate.code)}`,
    });

    return new Response(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="certificat-cap-emploi-${certificate.code}.pdf"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  });
}
