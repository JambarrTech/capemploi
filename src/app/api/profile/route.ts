import { db } from '@/lib/db';
import { requireApiSession } from '@/lib/auth/guards';
import { json, parseBody, runApi } from '@/lib/api/http';
import { toSessionUser } from '@/lib/auth/session';
import { profileSchema } from '@/lib/validation/schemas';

const AI_CONSENT_VERSION = '2026-12-22';

export async function PATCH(request: Request) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const data = await parseBody(request, profileSchema);

    const updated = await db().user.update({
      where: { id: user.id },
      data: {
        name: data.name,
        phone: data.phone,
        city: data.city,
        headline: data.headline,
        bio: data.bio,
        skills: data.skills,
        cvUrl: data.cvUrl,
        schoolName: data.schoolName,
        studyLevel: data.studyLevel,
        studyField: data.studyField,
        graduationYear: data.graduationYear,
        degreeName: data.degreeName,
        availability: data.availability,
        interests: data.interests,
        aiConsentAt: data.aiConsent ? new Date() : null,
        aiConsentVersion: data.aiConsent ? AI_CONSENT_VERSION : null,
      },
      include: { company: true },
    });

    return json({ user: toSessionUser(updated), message: 'Profil enregistré.' });
  });
}
