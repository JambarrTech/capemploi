import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { ApiError } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { requireManagedPathway, type ManagedPathway } from '@/lib/certifications/pathway-access';
import { Badge, PageContainer } from '@/components/ui';
import { routes } from '@/lib/routes';
import { pathwayStatusLabels, pathwayStatusTones } from '@/lib/format';
import { PathwayEvaluationSettingsForm } from './components/PathwayEvaluationSettingsForm';
import { QuestionManager } from './components/QuestionManager';

export async function CompanyPathwayQuestionsPage({ pathwayId }: { pathwayId: string }) {
  const user = await requireUser(['COMPANY']);

  let pathway: ManagedPathway;
  try {
    pathway = await requireManagedPathway(user, pathwayId);
  } catch (error) {
    if (error instanceof ApiError) notFound();
    throw error;
  }

  const questions = await db().question.findMany({
    where: { pathwayId },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      statement: true,
      options: true,
      correctIndex: true,
      explanation: true,
    },
  });

  return (
    <PageContainer as="section" style={{ paddingTop: 'clamp(32px, 6vw, 48px)' }}>
      <Link
        href={routes.company.pathways}
        className="text-muted"
        style={{ fontWeight: 500, textDecoration: 'underline' }}
      >
        Retour à mes formations
      </Link>

      <div style={{ marginTop: 20, maxWidth: 900 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800, lineHeight: 1.15 }}>
            Questions d’évaluation
          </h1>
          <Badge tone={pathwayStatusTones[pathway.status] ?? 'neutral'}>
            {pathwayStatusLabels[pathway.status] ?? pathway.status}
          </Badge>
        </div>
        <p className="text-muted" style={{ marginTop: 8, fontSize: 18 }}>
          {pathway.title}
        </p>
        <p className="text-muted" style={{ marginTop: 8 }}>
          Gérez les questions de l’évaluation finale et son barème. Les candidats doivent avoir
          terminé toutes les étapes et fait valider leurs projets pour y accéder.
        </p>
      </div>

      <div style={{ maxWidth: 900 }}>
        <PathwayEvaluationSettingsForm
          pathwayId={pathway.id}
          status={pathway.status as 'DRAFT' | 'PUBLISHED' | 'HIDDEN'}
          passingScore={pathway.passingScore}
          skills={pathway.skills}
        />
        <QuestionManager pathwayId={pathway.id} initialQuestions={questions} />
      </div>
    </PageContainer>
  );
}
