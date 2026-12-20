import type { Metadata } from 'next';
import { FormationsPage } from '@/features/formations/FormationsPage';

export const metadata: Metadata = { title: 'Formations pré-emploi' };

export default function Page({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string | string[]; level?: string | string[] }>;
}) {
  return <FormationsPage searchParams={searchParams} />;
}
