import type { Metadata } from 'next';
import { AdminCompaniesPage } from '@/features/admin/AdminCompaniesPage';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Admin : entreprises' };

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{ status?: string | string[] }>;
}) {
  await requireUser(['ADMIN']);
  return <AdminCompaniesPage searchParams={searchParams} />;
}
