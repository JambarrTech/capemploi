import type { Metadata } from 'next';
import { CompanyPathwaysPage } from '@/features/company/CompanyPathwaysPage';

export const metadata: Metadata = { title: 'Mes formations' };

export default function Page() {
  return <CompanyPathwaysPage />;
}
