import type { Metadata } from 'next';
import { CandidateCertificatesPage } from '@/features/candidate/CandidateCertificatesPage';

export const metadata: Metadata = { title: 'Mes certificats' };

export default function Page() {
  return <CandidateCertificatesPage />;
}
