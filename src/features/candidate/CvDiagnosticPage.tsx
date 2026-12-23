import Link from 'next/link';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth/session';
import { routes } from '@/lib/routes';
import { cvDiagnosticStoredResultSchema } from '@/lib/validation/schemas';
import { PageContainer } from '@/components/ui';
import {
  CvDiagnosticForm,
  type CvDiagnosticHistoryItem,
} from '@/features/candidate/CvDiagnosticForm';

export async function CvDiagnosticPage() {
  const user = await getSession();
  if (!user) return null;

  const diagnostics = await db().cvDiagnostic.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: {
      id: true,
      targetJob: true,
      overallScore: true,
      structureScore: true,
      clarityScore: true,
      relevanceScore: true,
      keywordsScore: true,
      writingScore: true,
      potentialScore: true,
      result: true,
      createdAt: true,
    },
  });

  const history: CvDiagnosticHistoryItem[] = diagnostics.map((diagnostic) => {
    const parsedResult = cvDiagnosticStoredResultSchema.safeParse(diagnostic.result);
    return {
      id: diagnostic.id,
      targetJob: diagnostic.targetJob,
      overallScore: diagnostic.overallScore,
      scores: {
        structure: diagnostic.structureScore,
        clarity: diagnostic.clarityScore,
        relevance: diagnostic.relevanceScore,
        keywords: diagnostic.keywordsScore,
        writing: diagnostic.writingScore,
        potential: diagnostic.potentialScore,
      },
      createdAt: diagnostic.createdAt.toISOString(),
      result: parsedResult.success ? parsedResult.data : null,
    };
  });

  return (
    <PageContainer as="section" style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div style={{ maxWidth: 900 }}>
        <Link
          href={routes.candidate.dashboard}
          className="text-muted"
          style={{ fontWeight: 500, textDecoration: 'underline' }}
        >
          Retour
        </Link>
        <div style={{ marginTop: 20 }}>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800 }}>Diagnostic CV</h1>
          <p className="text-muted" style={{ marginTop: 8, fontSize: 18 }}>
            Obtenez une note sur 100, des conseils concrets et des parcours adaptés au métier
            que vous visez.
          </p>
        </div>
        <div
          style={{
            marginTop: 20,
            padding: '16px 18px',
            borderRadius: 10,
            background: 'var(--color-primary-soft)',
            border: '1px solid var(--color-primary-border)',
            fontSize: 14,
            lineHeight: 1.55,
          }}
        >
          <strong>Confidentialité :</strong> votre CV est analysé côté serveur. Le texte complet
          n&apos;est pas conservé : seuls la note, les conseils et le métier visé sont enregistrés
          dans votre historique. Les e-mails, téléphones et adresses sont automatiquement masqués
          avant l&apos;analyse. Le service est réservé aux étudiants / élèves connectés.
        </div>
        <CvDiagnosticForm history={history} />
      </div>
    </PageContainer>
  );
}
