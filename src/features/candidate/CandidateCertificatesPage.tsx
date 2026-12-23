import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { Badge, Button, PageContainer, Pill } from '@/components/ui';
import { routes } from '@/lib/routes';
import {
  certificateStatusLabels,
  certificateStatusTones,
  formatDateLong,
} from '@/lib/format';

export async function CandidateCertificatesPage() {
  const user = await requireUser(['CANDIDATE']);

  const certificates = await db().certificate.findMany({
    where: { userId: user.id },
    orderBy: { issuedAt: 'desc' },
    take: 50,
    select: {
      id: true,
      code: true,
      score: true,
      skills: true,
      issuedAt: true,
      status: true,
      revokedAt: true,
      pathway: {
        select: {
          id: true,
          title: true,
          company: { select: { name: true } },
        },
      },
    },
  });

  return (
    <PageContainer as="section" style={{ paddingTop: 'clamp(32px, 6vw, 48px)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800 }}>Mes certificats</h1>
          <p className="text-muted" style={{ marginTop: 8, fontSize: 18 }}>
            Retrouvez et partagez les certificats obtenus à la fin de vos parcours.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Button href={routes.candidate.pathways} variant="outline">
            Mes parcours
          </Button>
          <Button href={routes.candidate.dashboard} variant="outline">
            Retour au tableau de bord
          </Button>
        </div>
      </div>

      {certificates.length === 0 ? (
        <div className="card" style={{ marginTop: 24, padding: 28, color: 'var(--color-muted)' }}>
          Vous n’avez pas encore obtenu de certificat. Terminez toutes les étapes d’un parcours,
          faites valider vos projets puis passez son évaluation pour obtenir votre premier
          certificat.{' '}
          <Link
            href={routes.candidate.pathways}
            style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
          >
            Voir mes parcours
          </Link>
        </div>
      ) : (
        <ul
          style={{
            listStyle: 'none',
            margin: '24px 0 0',
            padding: 0,
            display: 'grid',
            gap: 16,
          }}
        >
          {certificates.map((certificate) => {
            const valid = certificate.status === 'VALID';
            return (
              <li key={certificate.id} className="card" style={{ padding: 24 }}>
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: 22, fontWeight: 700 }}>
                      {certificate.pathway.title}
                    </h2>
                    <p className="text-muted" style={{ marginTop: 4 }}>
                      {certificate.pathway.company?.name ?? 'CAP EMPLOI'} · délivré le{' '}
                      {formatDateLong(certificate.issuedAt)}
                    </p>
                  </div>
                  <Badge tone={certificateStatusTones[certificate.status] ?? 'neutral'}>
                    {certificateStatusLabels[certificate.status] ?? certificate.status}
                  </Badge>
                </div>

                <p style={{ marginTop: 12 }}>
                  <strong>Score obtenu :</strong> {certificate.score} % ·{' '}
                  <strong>Code de vérification :</strong> {certificate.code}
                </p>

                {certificate.skills.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                    {certificate.skills.map((skill) => (
                      <Pill key={skill}>{skill}</Pill>
                    ))}
                  </div>
                )}

                {!valid && (
                  <p
                    style={{
                      marginTop: 12,
                      fontSize: 14,
                      color: 'var(--color-ink-soft)',
                    }}
                  >
                    Ce certificat a été révoqué
                    {certificate.revokedAt
                      ? ` le ${formatDateLong(certificate.revokedAt)}`
                      : ''}{' '}
                    et ne peut plus être téléchargé. Contactez l’administration si vous pensez
                    qu’il s’agit d’une erreur.
                  </p>
                )}

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
                  {valid && (
                    <a
                      className="btn"
                      href={`/api/certificates/${certificate.id}/pdf`}
                      style={{ textDecoration: 'none' }}
                    >
                      Télécharger le PDF
                    </a>
                  )}
                  <Link
                    href={routes.verification(certificate.code)}
                    className="btn btn--outline"
                    style={{ textDecoration: 'none' }}
                  >
                    Page de vérification
                  </Link>
                  <Link
                    href={routes.formationDetail(certificate.pathway.id)}
                    className="btn btn--outline"
                    style={{ textDecoration: 'none' }}
                  >
                    Revoir le parcours
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}
