import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth/session';
import { FormationDetailPage } from '@/features/formations/FormationDetailPage';

export const metadata: Metadata = { title: 'Parcours de formation' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [pathway, user] = await Promise.all([
    db().pathway.findUnique({
      where: { id },
      include: {
        company: { select: { name: true, status: true } },
        creator: { select: { name: true } },
        steps: {
          orderBy: { position: 'asc' },
          include: { activity: { select: { id: true, title: true } } },
        },
        _count: { select: { enrollments: true } },
      },
    }),
    getSession(),
  ]);

  if (!pathway || pathway.status !== 'PUBLISHED') notFound();

  const enrollment =
    user?.role === 'CANDIDATE'
      ? await db().pathwayEnrollment.findUnique({
          where: { pathwayId_userId: { pathwayId: id, userId: user.id } },
          include: { progress: true },
        })
      : null;

  return <FormationDetailPage pathway={pathway} user={user} enrollment={enrollment} />;
}
