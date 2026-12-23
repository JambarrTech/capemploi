import { routes } from '@/lib/routes';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth/session';
import { Button, PageContainer } from '@/components/ui';
import { ApplicationItem } from '@/features/candidate/components/ApplicationItem';
import { UpcomingActivityItem } from '@/features/candidate/components/UpcomingActivityItem';
import {
  applicationStatusLabels,
  applicationStatusTones,
  formatDate,
  initialsFor,
} from '@/lib/format';

export async function CandidateDashboardPage() {
  const user = await getSession();
  if (!user) return null;

  const [applications, registrations, enrollments, profile, unreadNotifications] = await Promise.all([
    db().application.findMany({
      where: { candidateId: user.id },
      include: {
        offer: { select: { id: true, title: true, company: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
    db().activityRegistration.findMany({
      where: { userId: user.id },
      include: {
        activity: {
          select: {
            id: true,
            title: true,
            date: true,
            location: true,
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
    db().pathwayEnrollment.findMany({
      where: { userId: user.id },
      include: {
        pathway: { select: { id: true, title: true, _count: { select: { steps: true } } } },
        progress: { select: { completedAt: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 3,
    }),
    db().user.findUnique({
      where: { id: user.id },
      select: {
        name: true,
        city: true,
        headline: true,
        bio: true,
        skills: true,
        cvUrl: true,
        studyField: true,
        studyLevel: true,
        degreeName: true,
        availability: true,
      },
    }),
    db().notification.count({ where: { userId: user.id, readAt: null } }),
  ]);

  const firstName = (profile?.name ?? user.name).split(/\s+/)[0] ?? user.name;
  const hasCv = Boolean(profile?.cvUrl);
  const hasSkills = (profile?.skills?.length ?? 0) > 0;
  const hasProfileBasics = Boolean(profile?.headline && profile?.city);
  const hasOrientationProfile = Boolean(profile?.studyField && profile?.studyLevel && profile?.degreeName);

  const checklist = [
    { label: 'CV ajouté', done: hasCv },
    { label: 'Compétences renseignées', done: hasSkills },
    { label: 'Profil complété (titre, ville)', done: hasProfileBasics },
    { label: 'Filière et diplôme renseignés', done: hasOrientationProfile },
    { label: 'Disponibilités renseignées', done: Boolean(profile?.availability) },
  ];
  const profileCompletion = Math.round(
    (checklist.filter((item) => item.done).length / checklist.length) * 100,
  );

  return (
    <>
      <section className="dashboard-hero">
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
          <div className="dashboard-hero__copy">
            <p className="dashboard-kicker">Espace étudiant · élève</p>
            <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800 }}>
              Bonjour {firstName}
            </h1>
            <p style={{ marginTop: 8, fontSize: 18 }}>
              Suivez vos candidatures, vos formations et les opportunités qui vous correspondent.
            </p>
          </div>
          <div className="dashboard-hero__actions">
            <Button href={routes.offers}>Explorer les offres</Button>
            <Button href={routes.candidate.profile} variant="outline">
              Mon profil
            </Button>
            <Button href={routes.candidate.notifications} variant="outline">
              Notifications{unreadNotifications ? ` (${unreadNotifications})` : ''}
            </Button>
          </div>
        </PageContainer>
      </section>
      <PageContainer className="dashboard-metrics" as="section" aria-label="Mes repères">
        <article className="dashboard-metric dashboard-metric--accent">
          <span>Candidatures</span>
          <strong>{applications.length}</strong>
          <small>suivies récemment</small>
        </article>
        <article className="dashboard-metric">
          <span>Activités</span>
          <strong>{registrations.length}</strong>
          <small>inscriptions en cours</small>
        </article>
        <article className="dashboard-metric">
          <span>Parcours</span>
          <strong>{enrollments.length}</strong>
          <small>formations engagées</small>
        </article>
        <article className="dashboard-metric dashboard-metric--progress">
          <span>Profil</span>
          <strong>{profileCompletion}%</strong>
          <small>à compléter pour être visible</small>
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
            Mes candidatures
          </h2>
          {applications.length === 0 ? (
            <p className="text-muted" style={{ marginTop: 16 }}>
              Vous n&apos;avez pas encore postulé.{' '}
              <a
                href={routes.offers}
                style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
              >
                Découvrir les offres
              </a>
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
              {applications.map((item) => (
                <ApplicationItem
                  key={item.id}
                  offerId={item.offer.id}
                  title={item.offer.title}
                  company={item.offer.company.name}
                  initials={initialsFor(item.offer.company.name)}
                  status={applicationStatusLabels[item.status] ?? item.status}
                  tone={applicationStatusTones[item.status] ?? 'neutral'}
                />
              ))}
            </ul>
          )}

          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 40 }}>
            Mes prochaines activités
          </h2>
          {registrations.length === 0 ? (
            <p className="text-muted" style={{ marginTop: 16 }}>
              Aucune activité inscrite pour le moment.{' '}
              <a
                href={routes.employability}
                style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
              >
                Voir les activités
              </a>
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
              {registrations.map((reg) => (
                <UpcomingActivityItem
                  key={reg.id}
                  day={formatDate(reg.activity.date)}
                  title={reg.activity.title}
                  host={`${reg.activity.company.name} · ${reg.activity.location}`}
                  href={routes.employability}
                />
              ))}
            </ul>
          )}

          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 40 }}>
            Mes parcours
          </h2>
          {enrollments.length === 0 ? (
            <p className="text-muted" style={{ marginTop: 16 }}>
              Vous n&apos;êtes inscrit à aucun parcours.{' '}
              <a
                href={routes.formations}
                style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
              >
                Découvrir les formations
              </a>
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
              {enrollments.map((enrollment) => {
                const total = enrollment.pathway._count.steps;
                const done = enrollment.progress.filter((p) => p.completedAt).length;
                const percent = total > 0 ? Math.round((done / total) * 100) : 0;
                return (
                  <li
                    key={enrollment.id}
                    className="card"
                    style={{ padding: 18, display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontWeight: 700 }}>{enrollment.pathway.title}</p>
                      <p className="text-muted" style={{ marginTop: 4, fontSize: 14 }}>
                        {done}/{total} étapes terminées ({percent} %)
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                      {total > 0 && done === total && (
                        <a
                          href={routes.candidate.pathwayEvaluation(enrollment.pathway.id)}
                          style={{ color: 'var(--color-primary-dark)', fontWeight: 600, textDecoration: 'underline' }}
                        >
                          Passer l’évaluation
                        </a>
                      )}
                      <a
                        href={routes.formationDetail(enrollment.pathway.id)}
                        style={{ color: 'var(--color-primary-dark)', fontWeight: 600, textDecoration: 'underline' }}
                      >
                        Continuer
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Button href={routes.candidate.pathways} variant="outline" style={{ padding: '8px 16px' }}>
              Voir tous mes parcours
            </Button>
            <Button href={routes.candidate.certificates} variant="outline" style={{ padding: '8px 16px' }}>
              Mes certificats
            </Button>
          </div>

          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 40 }}>
            Diagnostic CV
          </h2>
          <p className="text-muted" style={{ marginTop: 8 }}>
            Obtenez une note, des conseils concrets et des parcours adaptés au métier que vous
            visez.
          </p>
          <Button
            href={routes.candidate.cvDiagnostic}
            variant="outline"
            style={{ marginTop: 16 }}
          >
            Analyser mon CV
          </Button>

          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 40 }}>
            Mon orientation
          </h2>
          <p className="text-muted" style={{ marginTop: 8 }}>
            Explorez les métiers possibles et les compétences à renforcer dans votre domaine.
          </p>
          <Button href={routes.orientation} variant="outline" style={{ marginTop: 16 }}>
            Voir mes débouchés
          </Button>

          <h2 style={{ fontSize: 'clamp(21px, 3.5vw, 26px)', fontWeight: 700, marginTop: 40 }}>
            Mes publications
          </h2>
          <p className="text-muted" style={{ marginTop: 8 }}>
            Posez une question ou présentez un projet à la communauté.
          </p>
          <Button href={routes.candidate.newPost} style={{ marginTop: 16 }}>
            Nouvelle publication
          </Button>
        </div>
        <aside
          className="dashboard-side dashboard-profile-panel"
          style={{
            flex: '1 1 300px',
            maxWidth: 380,
            border: '1px solid var(--color-border)',
            borderRadius: 12,
            padding: 24,
            boxSizing: 'border-box',
          }}
        >
          <div className="dashboard-profile-panel__header">
            <div>
              <p className="dashboard-kicker dashboard-kicker--dark">Visibilité</p>
              <h3 style={{ fontSize: 20, fontWeight: 700 }}>Mon profil</h3>
            </div>
            <strong className="dashboard-profile-panel__score">{profileCompletion}%</strong>
          </div>
          <p className="text-muted" style={{ marginTop: 4, fontSize: 14 }}>
            Un profil complet est plus visible des recruteurs.
          </p>
          <ul
            style={{
              listStyle: 'none',
              margin: '20px 0 0',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {checklist.map((item) => (
              <li key={item.label} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <svg
                  style={{ flex: 'none' }}
                  width="18"
                  height="18"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  {item.done ? (
                    <>
                      <circle cx="8" cy="8" r="8" fill="#FFB003" />
                      <path
                        d="M4.5 8.3l2.3 2.3L11.5 6"
                        fill="none"
                        stroke="#001D25"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  ) : (
                    <circle cx="8" cy="8" r="7" fill="none" stroke="#00A585" strokeWidth="1.5" />
                  )}
                </svg>
                <div>
                  <p style={{ fontWeight: 600 }}>{item.label}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button href={routes.candidate.profile} style={{ marginTop: 24, width: '100%' }}>
            Modifier mon profil
          </Button>
        </aside>
      </PageContainer>
    </>
  );
}
