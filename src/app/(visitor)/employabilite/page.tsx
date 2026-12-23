import type { Metadata } from 'next';
import { EmployabilityPage } from '@/features/employability/EmployabilityPage';

export const metadata: Metadata = { title: 'Événements et concours' };

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{ type?: string | string[] }>;
}) {
  return <EmployabilityPage searchParams={searchParams} />;
}
