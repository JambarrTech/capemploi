import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth/session';
import { AdminModeratorsPage } from '@/features/admin/AdminModeratorsPage';

export const metadata: Metadata = { title: 'Admin : modérateurs' };

export default async function Page() {
  await requireUser(['ADMIN']);
  return <AdminModeratorsPage />;
}
