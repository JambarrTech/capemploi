import Link from 'next/link';
import { routes } from '@/lib/routes';
import { db } from '@/lib/db';
import { Badge, CountUp } from '@/components/ui';
import { companyStatusLabels, companyStatusTones, formatDate, roleLabels } from '@/lib/format';
import { getSession } from '@/lib/auth/session';

export async function AdminDashboardPage() {
  const session = await getSession();
  const isAdmin = session?.role === 'ADMIN';

  const [candidates, companies, offers, applications, pendingCompanies, draftOffers, reportedPosts, recentUsers] = await Promise.all([
    isAdmin ? db().user.count({ where: { role: 'CANDIDATE' } }) : Promise.resolve(0),
    isAdmin ? db().company.count() : Promise.resolve(0),
    isAdmin ? db().offer.count({ where: { status: 'PUBLISHED' } }) : Promise.resolve(0),
    isAdmin ? db().application.count() : Promise.resolve(0),
    isAdmin ? db().company.count({ where: { status: 'PENDING' } }) : Promise.resolve(0),
    isAdmin ? db().offer.count({ where: { status: 'DRAFT' } }) : Promise.resolve(0),
    db().post.count({ where: { status: 'PUBLISHED', reports: { gt: 0 } } }),
    isAdmin
      ? db().user.findMany({
          orderBy: { createdAt: 'desc' },
          take: 8,
          select: {
            id: true,
            name: true,
            role: true,
            createdAt: true,
            status: true,
            company: { select: { status: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const stats = isAdmin
    ? [
        { label: 'Candidats', value: candidates, note: 'Comptes étudiants et élèves' },
        { label: 'Entreprises', value: companies, note: 'Comptes recruteurs' },
        { label: 'Offres publiées', value: offers, note: 'Visibles sur la plateforme' },
        { label: 'Candidatures', value: applications, note: 'Total des demandes' },
      ]
    : [{ label: 'Publications signalées', value: reportedPosts, note: 'À examiner dans la communauté' }];

  const pendingTasks = isAdmin
    ? [
        { label: 'Entreprises à vérifier', count: pendingCompanies, href: routes.admin.companies },
        { label: 'Offres en brouillon', count: draftOffers, href: routes.admin.listings },
        { label: 'Publications signalées', count: reportedPosts, href: routes.admin.community },
      ]
    : [{ label: 'Publications signalées', count: reportedPosts, href: routes.admin.community }];

  const chartValues = stats.map((item) => item.value);
  const maxChartValue = Math.max(...chartValues, 1);

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard__header">
        <div>
          <p className="dashboard-kicker dashboard-kicker--dark">Pilotage CAP EMPLOI</p>
          <h1>Tableau de bord</h1>
          <p>{isAdmin ? 'Vue d’ensemble, modération et priorités de la plateforme.' : 'Espace de modération des publications signalées.'}</p>
        </div>
        <Link className="admin-dashboard__action" href={isAdmin ? routes.admin.companies : routes.admin.community}>
          {isAdmin ? 'Examiner les entreprises' : 'Modérer la communauté'}
        </Link>
      </header>

      <section className="admin-dashboard__metrics" aria-label="Indicateurs de la plateforme">
        {stats.map((item) => (
          <article key={item.label} className="admin-dashboard__metric">
            <p>{item.label}</p>
            <strong><CountUp value={item.value} /></strong>
            <small>{item.note}</small>
          </article>
        ))}
      </section>

      {isAdmin ? (
        <section className="admin-dashboard__queue" style={{ marginTop: 24 }}>
          <div className="admin-dashboard__panel-heading"><div><p className="dashboard-kicker dashboard-kicker--dark">Administration</p><h2>Gestion des accès</h2></div></div>
          <div className="admin-dashboard__tasks">
            <Link href={routes.admin.moderators} className="admin-dashboard__task"><span>Créer ou suspendre un modérateur</span><strong>→</strong></Link>
            <Link href={routes.admin.users} className="admin-dashboard__task"><span>Suspendre ou réactiver un compte</span><strong>→</strong></Link>
          </div>
        </section>
      ) : null}

      <section className="admin-dashboard__overview">
        <article className="admin-dashboard__chart">
          <div className="admin-dashboard__panel-heading">
            <div><p className="dashboard-kicker dashboard-kicker--dark">Repères</p><h2>{isAdmin ? 'Activité récente' : 'File de modération'}</h2></div>
            <span>{isAdmin ? 'Comptes et interactions' : 'Signalements ouverts'}</span>
          </div>
          <div className="admin-dashboard__bars">
            {chartValues.map((value, index) => (
              <div key={stats[index]!.label} className="admin-dashboard__bar">
                <span>{value}</span>
                <div style={{ height: `${Math.max(8, (value / maxChartValue) * 88)}px` }} />
                <small>{stats[index]!.label}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="admin-dashboard__queue">
          <div className="admin-dashboard__panel-heading"><div><p className="dashboard-kicker dashboard-kicker--dark">Modération</p><h2>À traiter</h2></div></div>
          <div className="admin-dashboard__tasks">
            {pendingTasks.map((task) => (
              <Link key={task.label} href={task.href} className="admin-dashboard__task"><span>{task.label}</span><strong>{task.count}</strong></Link>
            ))}
          </div>
        </article>
      </section>

      {isAdmin ? (
        <section className="admin-dashboard__registrations">
          <div className="admin-dashboard__section-heading">
            <div><p className="dashboard-kicker dashboard-kicker--dark">Communauté</p><h2>Dernières inscriptions</h2></div>
            <Link href={routes.admin.users}>Voir tous les utilisateurs</Link>
          </div>
          <div className="admin-dashboard__table">
            <table className="data-table" style={{ minWidth: 760 }}>
              <thead><tr><th scope="col">Nom</th><th scope="col">Profil</th><th scope="col">Inscrit le</th><th scope="col">Statut</th></tr></thead>
              <tbody>
                {recentUsers.map((user) => {
                  const status = user.role === 'COMPANY' ? (user.company?.status ?? 'PENDING') : user.status;
                  const tone = user.role === 'COMPANY' ? (companyStatusTones[status] ?? 'neutral') : status === 'ACTIVE' ? 'solid' : 'dark';
                  const label = user.role === 'COMPANY' ? (companyStatusLabels[status] ?? status) : status === 'ACTIVE' ? 'Actif' : 'Suspendu';
                  return <tr key={user.id}><td style={{ fontWeight: 700 }}>{user.name}</td><td>{roleLabels[user.role] ?? user.role}</td><td>{formatDate(user.createdAt)}</td><td><Badge tone={tone}>{label}</Badge></td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
