import type { Metadata } from 'next';
import { AdminFormationsPage } from '@/features/admin/AdminFormationsPage';

export const metadata: Metadata = { title: 'Admin : formations' };

export default function Page() {
  return <AdminFormationsPage />;
}
