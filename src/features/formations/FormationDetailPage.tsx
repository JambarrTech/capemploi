import Link from 'next/link';
import { routes } from '@/lib/routes';
import { Badge, Button, PageContainer, Pill } from '@/components/ui';
import type { SessionUser } from '@/lib/auth/types';
import {
  pathwayLevelLabels,
  reviewStatusLabels,
  reviewStatusTones,
  stepTypeLabels,
} from '@/lib/format';
import { EnrollPathwayButton } from './components/EnrollPathwayButton';
import { StepAction } from './components/StepAction';

type PathwayDetail = {
  id: string;
  title: string;
  description: string;
  level: string;
  company: { name: string; status: string } | null;
  creator: { name: string };
  _count: { enrollments: number };
  steps: {
    id: string;
    position: number;
    type: string;
    title: string;
    content: string;
    activity: { id: string; title: string } | null;
  }[];
};

type Enrollment = {
  id: string;
  status: string;
  progress: {
    stepId: string;
    completedAt: Date | null;
    submissionUrl: string | null;
    submissionText: string | null;
    reviewStatus: string | null;
    reviewComment: string | null;
  }[];
} | null;

export function FormationDetailPage({
  pathway,
  user,
  enrollment,
}: {
  pathway: PathwayDetail;
  user: SessionUser | null;
  enrollment: Enrollment;
}) {
  const progressByStep = new Map((enrollment?.progress ?? []).map((p) => [p.stepId, p]));
  const doneCount = (enrollment?.progress ?? []).filter((p) => p.completedAt).length;
  const total = pathway.steps.length;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <PageContainer as="section" style={{ paddingTop: 32 }}>
      <Link
        href={routes.formations}
        className="text-muted"
        style={{ fontWeight: 500, textDecoration: 'underline' }}
      >
        Retour aux formations
      </Link>

      <div
        style={{
          marginTop: 24,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'clamp(24px, 5vw, 48px)',
          alignItems: 'flex-start',
        }}
      >
        <div style={{ flex: '2 1 560px', minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <Pill>{pathwayLevelLabels[pathway.level] ?? pathway.level}</Pill>
            <span className="text-muted" style={{ fontSize: 14 }}>
              {total} étape{total > 1 ? 's' : ''}
            </span>
            <span className="text-muted" style={{ fontSize: 14 }}>
              {pathway._count.enrollments} inscrit{pathway._count.enrollments > 1 ? 's' : ''}
            </span>
          </div>
          <h1
            style={{
              fontSize: 'clamp(28px, 5vw, 40px)',
              fontWeight: 800,
              lineHeight: 1.1,
              marginTop: 14,
            }}
          >
            {pathway.title}
          </h1>
          <p className="text-muted" style={{ marginTop: 8 }}>
            Par {pathway.company?.name ?? pathway.creator.name}
          </p>
          <p style={{ marginTop: 20, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
            {pathway.description}
          </p>

          <h2 style={{ marginTop: 36, fontSize: 'clamp(20px, 3.5vw, 26px)', fontWeight: 700 }}>
            Étapes du parcours
          </h2>
          <ol
            style={{
              listStyle: 'none',
              margin: '16px 0 0',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {pathway.steps.map((step) => {
              const p = progressByStep.get(step.id);
              const done = Boolean(p?.completedAt);
              return (
                <li key={step.id} className="card" style={{ padding: 20 }}>
                  <div
                    style={{
                      display: 'flex',
                      gap: 12,
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: '1 1 320px' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                          Étape {step.position}
                        </span>
                        <Badge tone="neutral">{stepTypeLabels[step.type] ?? step.type}</Badge>
                        {done && <Badge tone="solid">Terminée</Badge>}
                        {p?.reviewStatus && !done && (
                          <Badge tone={reviewStatusTones[p.reviewStatus] ?? 'neutral'}>
                            {reviewStatusLabels[p.reviewStatus] ?? p.reviewStatus}
                          </Badge>
                        )}
                      </div>
                      <h3 style={{ marginTop: 8, fontSize: 20, fontWeight: 700 }}>{step.title}</h3>
                      <p
                        style={{
                          marginTop: 8,
                          lineHeight: 1.7,
                          whiteSpace: 'pre-line',
                          color: 'var(--color-ink-soft)',
                        }}
                      >
                        {step.content}
                      </p>
                      {step.activity && (
                        <p className="text-muted" style={{ marginTop: 10, fontSize: 14 }}>
                          Activité liée :{' '}
                          <Link
                            href={routes.employability}
                            style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
                          >
                            {step.activity.title}
                          </Link>
                        </p>
                      )}
                      {p?.reviewComment && (
                        <p style={{ marginTop: 10, fontSize: 14, color: 'var(--color-ink-soft)' }}>
                          <strong>Commentaire :</strong> {p.reviewComment}
                        </p>
                      )}
                    </div>
                    {enrollment && user?.role === 'CANDIDATE' && (
                      <StepAction
                        pathwayId={pathway.id}
                        stepId={step.id}
                        stepType={step.type}
                        completed={done}
                        reviewStatus={p?.reviewStatus ?? null}
                        submissionUrl={p?.submissionUrl ?? null}
                        submissionText={p?.submissionText ?? null}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <aside
          style={{
            flex: '1 1 280px',
            maxWidth: 380,
            border: '1px solid var(--color-border-strong)',
            borderRadius: 16,
            padding: 'clamp(16px, 4vw, 24px)',
            boxSizing: 'border-box',
          }}
        >
          {!user && (
            <>
              <Button
                href={`${routes.login}?next=${encodeURIComponent(routes.formationDetail(pathway.id))}`}
                style={{ width: '100%' }}
              >
                Se connecter pour s’inscrire
              </Button>
              <p className="text-muted" style={{ marginTop: 12, fontSize: 14 }}>
                Il faut un compte étudiant / élève pour suivre ce parcours.
              </p>
            </>
          )}

          {user && user.role !== 'CANDIDATE' && (
            <p className="text-muted" style={{ fontSize: 14 }}>
              Vous êtes connecté avec un compte{' '}
              {user.role === 'COMPANY' ? 'entreprise' : 'administrateur'}. Seuls les candidats
              peuvent s’inscrire aux parcours.
            </p>
          )}

          {user?.role === 'CANDIDATE' && !enrollment && <EnrollPathwayButton pathwayId={pathway.id} />}

          {user?.role === 'CANDIDATE' && enrollment && (
            <div>
              <p style={{ fontWeight: 700 }}>Votre progression</p>
              <div
                style={{
                  marginTop: 12,
                  height: 10,
                  background: 'var(--color-border)',
                  borderRadius: 999,
                  overflow: 'hidden',
                }}
                aria-label="Progression"
              >
                <div style={{ width: `${percent}%`, height: '100%', background: 'var(--color-primary)' }} />
              </div>
              <p className="text-muted" style={{ marginTop: 8, fontSize: 14 }}>
                {doneCount}/{total} étapes terminées ({percent} %)
              </p>
              {enrollment.status === 'COMPLETED' && (
                <p style={{ marginTop: 10, fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                  Parcours terminé.
                </p>
              )}
              {total > 0 && doneCount === total && (
                <Button
                  href={routes.candidate.pathwayEvaluation(pathway.id)}
                  style={{ width: '100%', marginTop: 16 }}
                >
                  Passer l’évaluation
                </Button>
              )}
              <Button href={routes.candidate.pathways} variant="outline" style={{ width: '100%', marginTop: 16 }}>
                Voir mes parcours
              </Button>
            </div>
          )}
        </aside>
      </div>
    </PageContainer>
  );
}
