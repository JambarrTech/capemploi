import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { PageContainer } from '@/components/ui';
import { CreatePathwayForm } from '@/features/company/components/CreatePathwayForm';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(['COMPANY']);
  const { id } = await params;
  const company = await db().company.findUnique({
    where: { ownerId: user.id },
    select: { id: true, activities: { select: { id: true, title: true }, orderBy: { date: 'desc' } } },
  });
  if (!company) notFound();
  const pathway = await db().pathway.findFirst({
    where: { id, OR: [{ creatorId: user.id }, { companyId: company.id }] },
    include: { steps: { orderBy: { position: 'asc' } } },
  });
  if (!pathway) notFound();

  return (
    <PageContainer as="section" style={{ paddingTop: 32, maxWidth: 860 }}>
      <CreatePathwayForm
        activities={company.activities}
        initial={{
          id: pathway.id,
          title: pathway.title,
          description: pathway.description,
          level: pathway.level,
          status: pathway.status,
          steps: pathway.steps.map((step) => ({
            id: step.id,
            type: step.type,
            title: step.title,
            content: step.content,
            activityId: step.activityId ?? '',
          })),
        }}
      />
    </PageContainer>
  );
}
