import type { Metadata } from 'next';
import { AdminFormationsPage } from '@/features/admin/AdminFormationsPage';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Admin : formations' };

export default async function Page() {
  await requireUser(['ADMIN']);
  return <AdminFormationsPage />;
}
