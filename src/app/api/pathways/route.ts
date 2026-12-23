import { db } from '@/lib/db';
import { clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { requireApiSession, requireVerifiedCompany } from '@/lib/auth/guards';
import { ApiError } from '@/lib/api/http';
import { pathwayCreateSchema } from '@/lib/validation/schemas';

export async function GET() {
  return runApi(new Request('http://local/api/pathways', { method: 'GET' }), async () => {
    const pathways = await db().pathway.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        company: { select: { name: true, status: true } },
        creator: { select: { name: true, role: true } },
        _count: { select: { steps: true, enrollments: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return json({ pathways });
  });
}

export async function POST(request: Request) {
  return runApi(request, async () => {
    const session = await requireApiSession(['ADMIN', 'COMPANY']);
    await rateLimit(`pathway:create:${session.id}:${clientIp(request)}`, 10, 24 * 60 * 60 * 1000);
    const data = await parseBody(request, pathwayCreateSchema);

    let companyId: string | null = null;
    if (session.role === 'COMPANY') {
      const { companyId: verifiedId } = await requireVerifiedCompany();
      companyId = verifiedId;
    } else if (session.company?.status === 'VERIFIED') {
      companyId = session.company.id;
    }

    const status = data.publish ? 'PUBLISHED' : 'DRAFT';
    if (data.publish && session.role === 'COMPANY' && !companyId) {
      throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
    }

    const pathway = await db().pathway.create({
      data: {
        title: data.title,
        description: data.description,
        level: data.level,
        passingScore: data.passingScore,
        skills: data.skills,
        status,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        creatorId: session.id,
        companyId,
        steps: {
          create: data.steps.map((step, index) => ({
            position: index + 1,
            type: step.type,
            title: step.title,
            content: step.content,
            activityId: step.activityId ?? null,
          })),
        },
      },
      select: { id: true },
    });

    return json({ pathway }, { status: 201 });
  });
}
