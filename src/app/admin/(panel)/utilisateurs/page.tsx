import type { Metadata } from 'next';
import { AdminUsersPage } from '@/features/admin/AdminUsersPage';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Admin : utilisateurs' };

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{ role?: string | string[]; status?: string | string[] }>;
}) {
  await requireUser(['ADMIN']);
  return <AdminUsersPage searchParams={searchParams} />;
}
