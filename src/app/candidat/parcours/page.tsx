import type { Metadata } from 'next';
import { CandidatePathwaysPage } from '@/features/candidate/CandidatePathwaysPage';

export const metadata: Metadata = { title: 'Mes parcours' };

export default function Page() {
  return <CandidatePathwaysPage />;
}
