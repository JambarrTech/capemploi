import Link from 'next/link';
import { routes } from '@/lib/routes';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { Button, PageContainer } from '@/components/ui';
import { CompanyOfferItem } from '@/features/company/components/CompanyOfferItem';
import { formatDate, initialsFor, offerTypeLabels } from '@/lib/format';

export async function CompanyDashboardPage() {
  const user = await requireUser(['COMPANY']);

  const company = await db().company.findUnique({
    where: { ownerId: user.id },
    include: {
      offers: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { _count: { select: { applications: true } } },
      },
      activities: { orderBy: { date: 'asc' }, take: 5 },
    },
  });

  if (!company) return null;

  const recentApplications = await db().application.findMany({
    where: { offer: { companyId: company.id } },
    include: {
      candidate: { select: { name: true, headline: true } },
      offer: { select: { title: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  const statusTone = (s: string) =>
    (s === 'PUBLISHED' ? 'solid' : s === 'DRAFT' ? 'neutral' : 'dark') as
      | 'solid'
      | 'neutral'
      | 'dark';
  const statusLabel = (s: string) =>
    s === 'PUBLISHED' ? 'Publiée' : s === 'DRAFT' ? 'Brouillon' : 'Fermée';
  const totalApplications = company.offers.reduce(
    (total, offer) => total + offer._count.applications,
    0,
  );
  const publishedOffers = company.offers.filter((offer) => offer.status === 'PUBLISHED').length;

  return (
    <>
      <section className="dashboard-hero dashboard-hero--company">
        <PageContainer
          className="dashboard-hero__inner"
          style={{
            paddingTop: 'clamp(32px, 6vw, 48px)',
            paddingBottom: 'clamp(32px, 6vw, 48px)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div className="dashboard-hero__copy" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ width: '100%' }}>
              <p className="dashboard-kicker">Espace recruteur</p>
              <h1 style={{ fontSize: 'clamp(26px, 5vw, 40px)', fontWeight: 800 }}>{company.name}</h1>
            </div>
            {company.status === 'VERIFIED' ? (
              <span
                className="verified-badge"
                style={{ marginLeft: 0, background: 'var(--color-white)' }}
              >
                Entreprise vérifiée
              </span>
            ) : (
              <span
                className="verified-badge"
                style={{ marginLeft: 0, background: 'var(--color-white)' }}
              >
                En attente de vérification
              </span>
            )}
          </div>
          <div className="dashboard-hero__actions">
            <Button href={routes.company.publishOffer}>Publier une offre</Button>
            <Button href={routes.company.publishActivity} variant="outline">
              Publier une activitǸ
            </Button>
            <Button href={routes.company.pathways} variant="outline">
              Mes formations
            </Button>
            <Button href={routes.company.newPost} variant="outline">
              Nouvelle publication
            </Button>
          </div>
        </PageContainer>
      </section>
      <PageContainer className="dashboard-metrics dashboard-metrics--company" as="section" aria-label="Indicateurs de recrutement">
        <article className="dashboard-metric dashboard-metric--accent">
          <span>Offres publiées</span>
          <strong>{publishedOffers}</strong>
          <small>visibles actuellement</small>
        </article>
        <article className="dashboard-metric">
          <span>Candidatures</span>
          <strong>{totalApplications}</strong>
          <small>reçues sur vos offres</small>
        </article>
        <article className="dashboard-metric">
          <span>Événements</span>
          <strong>{company.activities.length}</strong>
          <small>programmés à venir</small>
        </article>
        <article className="dashboard-metric dashboard-metric--progress">
          <span>Statut</span>
          <strong>{company.status === 'VERIFIED' ? 'OK' : '…'}</strong>
          <small>{company.status === 'VERIFIED' ? 'entreprise vérifiée' : 'validation en attente'}</small>
        </article>
      </PageContainer>
      <PageContainer
        className="dashboard-layout"
        as="section"
        style={{
          marginTop: 'clamp(32px, 5vw, 48px)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'clamp(24px, 5vw, 48px)',
          alignItems: 'flex-start',
        }}
      >
        <div className="dashboard-primary" style={{ flex: '2 1 560px', minWidth: 0 }}>
          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 0 }}>
            Mes offres
          </h2>
          {company.offers.length === 0 ? (
            <p className="text-muted" style={{ marginTop: 16 }}>
              Aucune offre pour le moment.
            </p>
          ) : (
            <ul
              style={{
                listStyle: 'none',
                margin: '16px 0 0',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              {company.offers.map((offer) => (
                <CompanyOfferItem
                  key={offer.id}
                  id={offer.id}
                  title={offer.title}
                  initial={initialsFor(offer.title)}
                  meta={`${offerTypeLabels[offer.type] ?? offer.type} · ${offer.city}`}
                  statusLabel={statusLabel(offer.status)}
                  tone={statusTone(offer.status)}
                  status={offer.status}
                  applicantsLabel={`${offer._count.applications} candidature${offer._count.applications > 1 ? 's' : ''}`}
                />
              ))}
            </ul>
          )}

          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 40 }}>
            Candidatures récentes
          </h2>
          {recentApplications.length === 0 ? (
            <p className="text-muted" style={{ marginTop: 16 }}>
              Aucune candidature reçue pour le moment.
            </p>
          ) : (
            <ul
              style={{
                listStyle: 'none',
                margin: '16px 0 0',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              {recentApplications.map((app) => (
                <li
                  key={app.id}
                  className="card"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 999,
                      background: 'var(--color-primary-soft)',
                      color: 'var(--color-primary-ink)',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {initialsFor(app.candidate.name)}
                  </span>
                  <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                    <p style={{ fontWeight: 700 }}>{app.candidate.name}</p>
                    <p className="text-muted" style={{ fontSize: 14 }}>
                      {app.offer.title}
                      {app.candidate.headline ? ` · ${app.candidate.headline}` : ''}
                    </p>
                  </div>
                  <Link
                    href={{
                      pathname: routes.company.applicantProfile,
                      query: { id: app.id },
                    }}
                    style={{
                      fontWeight: 600,
                      color: 'var(--color-primary-dark)',
                      textDecoration: 'underline',
                      textUnderlineOffset: 4,
                    }}
                  >
                    Voir le profil
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div style={{ marginTop: 16 }}>
            <Link
              href={routes.company.applications}
              style={{
                fontWeight: 600,
                color: 'var(--color-primary-dark)',
                textDecoration: 'underline',
                textUnderlineOffset: 4,
              }}
            >
              Voir toutes les candidatures
            </Link>
          </div>
        </div>

        <aside className="dashboard-side dashboard-activities-panel" style={{ flex: '1 1 280px', minWidth: 0 }}>
          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 0 }}>
            Mes activités
          </h2>
          {company.activities.length === 0 ? (
            <p className="text-muted" style={{ marginTop: 16 }}>
              Aucune activité planifiée.
            </p>
          ) : (
            <ul
              style={{
                listStyle: 'none',
                margin: '16px 0 0',
                padding: 0,
                display: 'grid',
                gap: 12,
              }}
            >
              {company.activities.map((activity) => (
                <li key={activity.id} className="card" style={{ gap: 6 }}>
                  <p style={{ fontWeight: 700 }}>{activity.title}</p>
                  <p className="text-muted" style={{ fontSize: 14 }}>
                    {formatDate(activity.date)} · {activity.location}
                  </p>
                  <Button href={routes.company.manageActivity(activity.id)} variant="outline" size="sm" style={{ marginTop: 8, alignSelf: 'flex-start' }}>
                    Gérer
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </PageContainer>
    </>
  );
}
