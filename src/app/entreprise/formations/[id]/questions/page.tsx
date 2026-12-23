import type { Metadata } from 'next';
import { CompanyPathwayQuestionsPage } from '@/features/certifications/CompanyPathwayQuestionsPage';

export const metadata: Metadata = { title: 'Questions du parcours' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CompanyPathwayQuestionsPage pathwayId={id} />;
}
