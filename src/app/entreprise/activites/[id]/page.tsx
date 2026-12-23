import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { PublishActivityForm } from '@/features/company/PublishActivityForm';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(['COMPANY']);
  const { id } = await params;
  const company = await db().company.findUnique({ where: { ownerId: user.id }, select: { id: true } });
  if (!company) notFound();
  const activity = await db().activity.findFirst({ where: { id, companyId: company.id } });
  if (!activity) notFound();
  return <PublishActivityForm initial={{
    id: activity.id,
    title: activity.title,
    type: activity.type,
    date: activity.date.toISOString().slice(0, 10),
    location: activity.location,
    capacity: activity.capacity,
    description: activity.description,
    organizer: activity.organizer,
    deadline: activity.deadline?.toISOString().slice(0, 10) ?? null,
    eligibility: activity.eligibility,
    prize: activity.prize,
    registrationUrl: activity.registrationUrl,
    resultsUrl: activity.resultsUrl,
  }} />;
}
