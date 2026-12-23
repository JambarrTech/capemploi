import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { PageContainer } from '@/components/ui';
import { getSession } from '@/lib/auth/session';
import { CandidateProfileForm } from '@/features/candidate/CandidateProfileForm';
import { PathwaysShowcase } from '@/features/certifications/components/PathwaysShowcase';

export const metadata: Metadata = { title: 'Mon profil' };

export default async function Page() {
  const session = await getSession();
  if (!session) return null;

  const user = await db().user.findUnique({
    where: { id: session.id },
    select: {
      name: true,
      phone: true,
      city: true,
      headline: true,
      bio: true,
      skills: true,
      cvUrl: true,
      schoolName: true,
      studyLevel: true,
      studyField: true,
      graduationYear: true,
      degreeName: true,
      availability: true,
      interests: true,
      aiConsentAt: true,
    },
  });

  return (
<<<<<<< HEAD
    <CandidateProfileForm
      initial={{
        name: user?.name ?? '',
        phone: user?.phone ?? '',
        city: user?.city ?? '',
        headline: user?.headline ?? '',
        bio: user?.bio ?? '',
        skills: (user?.skills ?? []).join(', '),
        cvUrl: user?.cvUrl ?? '',
        schoolName: user?.schoolName ?? '',
        studyLevel: user?.studyLevel ?? '',
        studyField: user?.studyField ?? '',
        graduationYear: user?.graduationYear ? String(user.graduationYear) : '',
        degreeName: user?.degreeName ?? '',
        availability: user?.availability ?? '',
        interests: (user?.interests ?? []).join(', '),
        aiConsent: Boolean(user?.aiConsentAt),
      }}
    />
=======
    <>
      <CandidateProfileForm
        initial={{
          name: user?.name ?? '',
          phone: user?.phone ?? '',
          city: user?.city ?? '',
          headline: user?.headline ?? '',
          bio: user?.bio ?? '',
          skills: (user?.skills ?? []).join(', '),
          cvUrl: user?.cvUrl ?? '',
        }}
      />
      <PageContainer as="section" style={{ paddingTop: 0, paddingBottom: 'clamp(32px, 6vw, 64px)' }}>
        <div style={{ maxWidth: 720 }}>
          <PathwaysShowcase userId={session.id} viewer="candidate" />
        </div>
      </PageContainer>
    </>
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
  );
}
