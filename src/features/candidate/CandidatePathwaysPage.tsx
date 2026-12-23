import Link from 'next/link';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth/session';
import { Badge, Button, PageContainer, Pill } from '@/components/ui';
import { routes } from '@/lib/routes';
import { pathwayLevelLabels, reviewStatusLabels, reviewStatusTones } from '@/lib/format';

export async function CandidatePathwaysPage() {
  const user = await getSession();
  if (!user) return null;

  const enrollments = await db().pathwayEnrollment.findMany({
    where: { userId: user.id },
    include: {
      pathway: {
        include: {
          company: { select: { name: true } },
          creator: { select: { name: true } },
          _count: { select: { steps: true } },
        },
      },
      progress: { select: { completedAt: true, reviewStatus: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <PageContainer as="section" style={{ paddingTop: 'clamp(32px, 6vw, 48px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800 }}>Mes parcours</h1>
          <p className="text-muted" style={{ marginTop: 8, fontSize: 18 }}>
            Suivez votre progression et terminez vos étapes.
          </p>
        </div>
        <Button href={routes.formations} variant="outline">Découvrir les parcours</Button>
      </div>

      {enrollments.length === 0 ? (
        <div className="card" style={{ marginTop: 24, padding: 28, color: 'var(--color-muted)' }}>
          Vous n’êtes inscrit à aucun parcours pour le moment.{' '}
          <Link href={routes.formations} style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}>
            Voir les formations
          </Link>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: '24px 0 0', padding: 0, display: 'grid', gap: 16 }}>
          {enrollments.map((enrollment) => {
            const total = enrollment.pathway._count.steps;
            const done = enrollment.progress.filter((p) => p.completedAt).length;
            const percent = total > 0 ? Math.round((done / total) * 100) : 0;
            const pendingReview = enrollment.progress.some((p) => p.reviewStatus === 'PENDING');
            return (
              <li key={enrollment.id} className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Pill>{pathwayLevelLabels[enrollment.pathway.level] ?? enrollment.pathway.level}</Pill>
                  <Badge tone={enrollment.status === 'COMPLETED' ? 'solid' : 'soft'}>
                    {enrollment.status === 'COMPLETED' ? 'Terminé' : 'En cours'}
                  </Badge>
                  {pendingReview && <Badge tone={reviewStatusTones.PENDING}>{reviewStatusLabels.PENDING}</Badge>}
                </div>
                <h2 style={{ marginTop: 12, fontSize: 24, fontWeight: 700 }}>{enrollment.pathway.title}</h2>
                <p className="text-muted" style={{ marginTop: 6 }}>
                  Par {enrollment.pathway.company?.name ?? enrollment.pathway.creator.name}
                </p>
                <div style={{ marginTop: 16, height: 10, background: 'var(--color-border)', borderRadius: 999, overflow: 'hidden' }} aria-label="Progression">
                  <div style={{ width: `${percent}%`, height: '100%', background: 'var(--color-primary)' }} />
                </div>
                <p className="text-muted" style={{ marginTop: 8, fontSize: 14 }}>
                  {done}/{total} étapes terminées ({percent} %)
                </p>
                <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Button href={routes.formationDetail(enrollment.pathway.id)} variant="outline">Continuer</Button>
                  {total > 0 && done === total && (
                    <Button href={routes.candidate.pathwayEvaluation(enrollment.pathway.id)}>
                      Passer l’évaluation
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}
