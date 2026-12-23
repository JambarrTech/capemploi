import type { Metadata } from 'next';
import { AdminSettingsPage } from '@/features/admin/AdminSettingsPage';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Admin : paramètres' };

export default async function Page() {
  await requireUser(['ADMIN']);
  return <AdminSettingsPage />;
}
