import type { Metadata } from 'next';
import { CandidateDashboardPage } from '@/features/candidate/CandidateDashboardPage';

export const metadata: Metadata = { title: 'Espace étudiant / élève' };

export default async function Page() {
  return <CandidateDashboardPage />;
}
