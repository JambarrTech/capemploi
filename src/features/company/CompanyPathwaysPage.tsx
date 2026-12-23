import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { Badge, Button, PageContainer, Pill } from '@/components/ui';
import { routes } from '@/lib/routes';
import {
  formatDate,
  pathwayLevelLabels,
  pathwayStatusLabels,
  pathwayStatusTones,
  stepTypeLabels,
} from '@/lib/format';
import { CreatePathwayForm } from './components/CreatePathwayForm';
import { ReviewSubmissionForm } from './components/ReviewSubmissionForm';
import { CompanyPathwayActions } from './components/CompanyPathwayActions';

export async function CompanyPathwaysPage() {
  const user = await requireUser(['COMPANY']);
  const company = await db().company.findUnique({
    where: { ownerId: user.id },
    select: {
      id: true,
      activities: {
        select: { id: true, title: true },
        orderBy: { date: 'desc' },
        take: 50,
      },
    },
  });

  if (!company) return null;

  const [pathways, submissions] = await Promise.all([
    db().pathway.findMany({
      where: { OR: [{ companyId: company.id }, { creatorId: user.id }] },
      include: { _count: { select: { steps: true, enrollments: true, questions: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    db().stepProgress.findMany({
      where: {
        reviewStatus: 'PENDING',
        step: {
          pathway: { OR: [{ companyId: company.id }, { creatorId: user.id }] },
        },
      },
      include: {
        step: {
          select: {
            title: true,
            type: true,
            pathway: { select: { id: true, title: true } },
          },
        },
        enrollment: { select: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ]);

  return (
    <PageContainer as="section" style={{ paddingTop: 'clamp(32px, 6vw, 48px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800 }}>Mes formations</h1>
          <p className="text-muted" style={{ marginTop: 8, fontSize: 18 }}>
            Créez des parcours guidés et relisez les projets déposés par les candidats.
          </p>
        </div>
        <Button href={routes.company.dashboard} variant="outline">
          Retour au tableau de bord
        </Button>
      </div>

      <div style={{ marginTop: 28 }}>
        <CreatePathwayForm activities={company.activities} />
      </div>

      <h2 style={{ fontSize: 24, fontWeight: 700, marginTop: 48 }}>Parcours créés</h2>
      {pathways.length === 0 ? (
        <div className="card" style={{ marginTop: 16, padding: 24, color: 'var(--color-muted)' }}>
          Aucun parcours créé pour le moment.
        </div>
      ) : (
        <div style={{ overflowX: 'auto', marginTop: 16 }}>
          <table className="data-table" style={{ minWidth: 980 }}>
            <thead>
              <tr>
                <th scope="col">Parcours</th>
                <th scope="col">Niveau</th>
                <th scope="col">Étapes</th>
                <th scope="col">Inscrits</th>
                <th scope="col">Questions</th>
                <th scope="col">Statut</th>
                <th scope="col">Créé le</th>
<<<<<<< HEAD
                <th scope="col">Actions</th>
=======
                <th scope="col">Liens</th>
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
              </tr>
            </thead>
            <tbody>
              {pathways.map((pathway) => (
                <tr key={pathway.id}>
                  <td style={{ fontWeight: 600 }}>{pathway.title}</td>
                  <td>{pathwayLevelLabels[pathway.level] ?? pathway.level}</td>
                  <td>{pathway._count.steps}</td>
                  <td>{pathway._count.enrollments}</td>
                  <td>{pathway._count.questions}</td>
                  <td>
                    <Badge tone={pathwayStatusTones[pathway.status] ?? 'neutral'}>
                      {pathwayStatusLabels[pathway.status] ?? pathway.status}
                    </Badge>
                  </td>
                  <td>{formatDate(pathway.createdAt)}</td>
<<<<<<< HEAD
                  <td style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button
                      href={routes.company.managePathway(pathway.id)}
                      variant="outline"
                      size="sm"
                      style={{ padding: '8px 12px' }}
                    >
                      Modifier
                    </Button>
                    <Button href={routes.formationDetail(pathway.id)} variant="outline" size="sm" style={{ padding: '8px 12px' }}>
                      Voir
                    </Button>
                    <CompanyPathwayActions id={pathway.id} />
=======
                  <td>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <Button
                        href={routes.formationDetail(pathway.id)}
                        variant="outline"
                        size="sm"
                        style={{ padding: '8px 12px' }}
                      >
                        Voir
                      </Button>
                      <Button
                        href={routes.company.pathwayQuestions(pathway.id)}
                        variant="outline"
                        size="sm"
                        style={{ padding: '8px 12px' }}
                      >
                        Questions
                      </Button>
                    </div>
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ fontSize: 24, fontWeight: 700, marginTop: 48 }}>Projets à relire</h2>
      {submissions.length === 0 ? (
        <div className="card" style={{ marginTop: 16, padding: 24, color: 'var(--color-muted)' }}>
          Aucun rendu en attente de relecture.
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: '16px 0 0', padding: 0, display: 'grid', gap: 16 }}>
          {submissions.map((submission) => (
            <li key={submission.id} className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <Pill>{stepTypeLabels[submission.step.type] ?? submission.step.type}</Pill>
                <span className="text-muted" style={{ fontSize: 13 }}>
                  {submission.step.pathway.title}
                </span>
              </div>
              <h3 style={{ marginTop: 10, fontSize: 20, fontWeight: 700 }}>
                {submission.step.title}
              </h3>
              <p className="text-muted" style={{ marginTop: 6, fontSize: 14 }}>
                Candidat : {submission.enrollment.user.name}
              </p>
              <ReviewSubmissionForm
                id={submission.id}
                submissionUrl={submission.submissionUrl}
                submissionText={submission.submissionText}
              />
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
