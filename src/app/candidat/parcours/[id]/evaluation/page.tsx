import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ApiError } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import {
  getEvaluationContext,
  type EvaluationContext,
} from '@/lib/certifications/evaluation-service';
import { PathwayEvaluationPage } from '@/features/certifications/PathwayEvaluationPage';

export const metadata: Metadata = { title: 'Évaluation du parcours' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(['CANDIDATE']);

  let context: EvaluationContext;
  try {
    context = await getEvaluationContext(id, user.id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return <PathwayEvaluationPage pathwayId={id} context={context} />;
}
