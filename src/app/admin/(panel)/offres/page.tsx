import type { Metadata } from 'next';
import { AdminListingsPage } from '@/features/admin/AdminListingsPage';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Admin : offres et activités' };

export default async function Page() {
  await requireUser(['ADMIN']);
  return <AdminListingsPage />;
}
