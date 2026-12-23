import { db } from '@/lib/db';
import { json, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';

export async function GET(request: Request) {
  return runApi(request, async () => {
    await requireApiSession(['ADMIN']);

    const certificates = await db().certificate.findMany({
      orderBy: { issuedAt: 'desc' },
      take: 500,
      select: {
        id: true,
        code: true,
        score: true,
        skills: true,
        issuedAt: true,
        status: true,
        revokedAt: true,
        user: { select: { id: true, name: true, email: true } },
        pathway: {
          select: {
            id: true,
            title: true,
            company: { select: { name: true } },
          },
        },
      },
    });

    return json({ certificates });
  });
}
