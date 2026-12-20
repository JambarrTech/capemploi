import type { Metadata } from 'next';
import { CvDiagnosticPage } from '@/features/candidate/CvDiagnosticPage';

export const metadata: Metadata = { title: 'Diagnostic CV' };

export default async function Page() {
  return <CvDiagnosticPage />;
}
