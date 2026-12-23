import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { PublishOfferForm } from '@/features/company/PublishOfferForm';

export const metadata: Metadata = { title: 'Modifier une offre' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(['COMPANY']);
  const { id } = await params;
  const offer = await db().offer.findFirst({ where: { id, company: { ownerId: user.id } } });
  if (!offer) notFound();

  return (
    <PublishOfferForm
      initial={{
        ...offer,
        deadline: offer.deadline?.toISOString().slice(0, 10) ?? null,
      }}
    />
  );
}
