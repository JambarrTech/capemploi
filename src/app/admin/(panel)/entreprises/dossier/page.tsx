import type { Metadata } from 'next';
import { AdminCompanyReviewPage } from '@/features/admin/AdminCompanyReviewPage';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Admin : dossier entreprise' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser(['ADMIN']);
  return <AdminCompanyReviewPage searchParams={searchParams} />;
}
