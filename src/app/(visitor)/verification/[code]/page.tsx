import Link from 'next/link';
import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { Badge, Button, PageContainer } from '@/components/ui';
import { routes } from '@/lib/routes';
import { formatDateLong } from '@/lib/format';

export const metadata: Metadata = { title: 'Vérification d’un certificat' };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const normalized = code.trim().toUpperCase().slice(0, 64);

  const certificate = normalized
    ? await db().certificate.findUnique({
        where: { code: normalized },
        select: {
          code: true,
          status: true,
          issuedAt: true,
          revokedAt: true,
          user: { select: { name: true } },
          pathway: { select: { title: true } },
        },
      })
    : null;

  return (
    <PageContainer as="section" style={{ paddingTop: 'clamp(40px, 7vw, 72px)', paddingBottom: 72 }}>
      <div style={{ maxWidth: 680 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--color-primary-dark)',
          }}
        >
          Vérification publique
        </p>
        <h1
          style={{
            fontSize: 'clamp(28px, 5vw, 40px)',
            fontWeight: 800,
            lineHeight: 1.15,
            marginTop: 8,
          }}
        >
          Vérifier un certificat CAP EMPLOI
        </h1>
        <p className="text-muted" style={{ marginTop: 10, fontSize: 17, lineHeight: 1.7 }}>
          Saisissez le code de vérification figurant sur un certificat pour contrôler sa
          validité.
        </p>

        {!certificate ? (
          <div className="card" style={{ marginTop: 24, padding: 24 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>Certificat introuvable</h2>
            <p className="text-muted" style={{ marginTop: 8, lineHeight: 1.7 }}>
              Aucun certificat ne correspond au code <strong>{normalized || '—'}</strong>. Vérifiez
              que le code a été saisi correctement, sans espace ni caractère manquant.
            </p>
            <div style={{ marginTop: 18 }}>
              <Button href={routes.home} variant="outline">
                Retour à l’accueil
              </Button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ marginTop: 24, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Badge tone={certificate.status === 'VALID' ? 'solid' : 'dark'}>
                {certificate.status === 'VALID' ? 'Certificat valide' : 'Certificat révoqué'}
              </Badge>
              <span style={{ fontFamily: 'monospace', fontSize: 14 }}>{certificate.code}</span>
            </div>

            <dl
              style={{
                margin: '20px 0 0',
                display: 'grid',
                gridTemplateColumns: 'minmax(120px, 180px) 1fr',
                rowGap: 12,
                columnGap: 16,
                lineHeight: 1.6,
              }}
            >
              <dt className="text-muted">Titulaire</dt>
              <dd style={{ fontWeight: 700 }}>{certificate.user.name}</dd>
              <dt className="text-muted">Parcours</dt>
              <dd style={{ fontWeight: 600 }}>{certificate.pathway.title}</dd>
              <dt className="text-muted">Date de délivrance</dt>
              <dd>{formatDateLong(certificate.issuedAt)}</dd>
              {certificate.status === 'REVOKED' && certificate.revokedAt && (
                <>
                  <dt className="text-muted">Date de révocation</dt>
                  <dd>{formatDateLong(certificate.revokedAt)}</dd>
                </>
              )}
            </dl>

            {certificate.status !== 'VALID' && (
              <p
                style={{
                  marginTop: 18,
                  padding: '10px 12px',
                  borderRadius: 8,
                  fontSize: 14,
                  lineHeight: 1.6,
                  background: '#fdecec',
                  color: '#8a1c1c',
                  border: '1px solid #f3c4c4',
                }}
              >
                Ce certificat a été révoqué par l’administration de CAP EMPLOI et ne doit plus être
                présenté comme valide.
              </p>
            )}

            <p className="text-muted" style={{ marginTop: 20, fontSize: 13, lineHeight: 1.6 }}>
              Cette page de vérification n’affiche que les informations nécessaires au contrôle du
              certificat. Pour toute question,{' '}
              <Link
                href={routes.home}
                style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
              >
                contactez CAP EMPLOI
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
