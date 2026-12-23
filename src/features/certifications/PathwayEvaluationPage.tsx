import Link from 'next/link';
import { Badge, Button, PageContainer } from '@/components/ui';
import { routes } from '@/lib/routes';
import { formatDateLong } from '@/lib/format';
import type { EvaluationContext } from '@/lib/certifications/evaluation-service';
import { PathwayEvaluationForm } from './components/PathwayEvaluationForm';

export function PathwayEvaluationPage({
  pathwayId,
  context,
}: {
  pathwayId: string;
  context: EvaluationContext;
}) {
  const { pathway, completion, validCertificate, revokedCertificate } = context;

  return (
    <PageContainer as="section" style={{ paddingTop: 32 }}>
      <Link
        href={routes.formationDetail(pathwayId)}
        className="text-muted"
        style={{ fontWeight: 500, textDecoration: 'underline' }}
      >
        Retour au parcours
      </Link>

      <div style={{ marginTop: 20, maxWidth: 820 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--color-primary-dark)',
          }}
        >
          Évaluation finale
        </p>
        <h1
          style={{
            fontSize: 'clamp(28px, 5vw, 40px)',
            fontWeight: 800,
            lineHeight: 1.15,
            marginTop: 6,
          }}
        >
          {pathway.title}
        </h1>
        <p className="text-muted" style={{ marginTop: 8 }}>
          Par {pathway.companyName ?? 'CAP EMPLOI'} · étapes validées : {completion.validatedSteps}/
          {completion.totalSteps}
        </p>
      </div>

      {validCertificate ? (
        <div
          className="card"
          style={{
            marginTop: 24,
            padding: 24,
            maxWidth: 820,
            borderColor: 'var(--color-primary)',
          }}
        >
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <Badge tone="solid">Certificat obtenu</Badge>
            <span className="text-muted" style={{ fontSize: 14 }}>
              Délivré le {formatDateLong(validCertificate.issuedAt)}
            </span>
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginTop: 14 }}>
            Vous avez déjà validé ce parcours
          </h2>
          <p style={{ marginTop: 8 }}>
            <strong>Score :</strong> {validCertificate.score} % ·{' '}
            <strong>Code :</strong> {validCertificate.code}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
            <a
              className="btn"
              href={`/api/certificates/${validCertificate.id}/pdf`}
              style={{ textDecoration: 'none' }}
            >
              Télécharger le certificat PDF
            </a>
            <Link
              href={routes.verification(validCertificate.code)}
              className="btn btn--outline"
              style={{ textDecoration: 'none' }}
            >
              Page de vérification
            </Link>
            <Link
              href={routes.candidate.certificates}
              className="btn btn--outline"
              style={{ textDecoration: 'none' }}
            >
              Mes certificats
            </Link>
          </div>
        </div>
      ) : revokedCertificate ? (
        <div className="card" style={{ marginTop: 24, padding: 24, maxWidth: 820 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Certificat révoqué</h2>
          <p className="text-muted" style={{ marginTop: 8, lineHeight: 1.7 }}>
            Le certificat précédemment délivré pour ce parcours a été révoqué. Contactez
            l’administration si vous pensez qu’il s’agit d’une erreur.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
            <Button href={routes.formationDetail(pathwayId)} variant="outline">
              Retour au parcours
            </Button>
            <Button href={routes.candidate.certificates} variant="outline">
              Mes certificats
            </Button>
          </div>
        </div>
      ) : context.canTake ? (
        <PathwayEvaluationForm
          pathwayId={pathway.id}
          questions={context.questions}
          passingScore={pathway.passingScore}
          attemptsRemaining={context.attemptsRemaining}
        />
      ) : (
        <div className="card" style={{ marginTop: 24, padding: 24, maxWidth: 820 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>
            L’évaluation n’est pas encore accessible
          </h2>
          <p className="text-muted" style={{ marginTop: 8, lineHeight: 1.7 }}>
            Voici ce qu’il faut compléter avant de pouvoir passer l’évaluation de ce parcours :
          </p>
          <ul style={{ marginTop: 12, paddingLeft: 20, display: 'grid', gap: 8 }}>
            {context.blockers.map((blocker) => (
              <li key={blocker} style={{ lineHeight: 1.6 }}>
                {blocker}
              </li>
            ))}
          </ul>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
            <Button href={routes.formationDetail(pathwayId)}>
              {context.enrolled ? 'Continuer le parcours' : 'Voir le parcours'}
            </Button>
            <Button href={routes.candidate.pathways} variant="outline">
              Mes parcours
            </Button>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
