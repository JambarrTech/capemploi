import type { Metadata } from 'next';
import { AdminCertificationsPage } from '@/features/admin/AdminCertificationsPage';

export const metadata: Metadata = { title: 'Admin : certifications' };

export default function Page() {
  return <AdminCertificationsPage />;
}
