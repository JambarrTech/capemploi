import { db } from '@/lib/db';
import { Badge } from '@/components/ui';
import { activityTypeLabels, formatDate, offerTypeLabels } from '@/lib/format';
import { AdminModerationActions } from './components/AdminModerationActions';

export async function AdminListingsPage() {
  const [offers, activities] = await Promise.all([
    db().offer.findMany({ include: { company: { select: { name: true } }, _count: { select: { applications: true } } }, orderBy: { createdAt: 'desc' }, take: 100 }),
    db().activity.findMany({ include: { company: { select: { name: true } }, _count: { select: { registrations: true } } }, orderBy: { date: 'desc' }, take: 100 }),
  ]);
  const offerTone = (status: string) => (status === 'PUBLISHED' ? 'solid' : status === 'DRAFT' ? 'neutral' : 'dark') as 'solid' | 'neutral' | 'dark';
  const offerLabel = (status: string) => status === 'PUBLISHED' ? 'Publiée' : status === 'DRAFT' ? 'Brouillon' : 'Fermée';

  return (
    <>
      <header className="admin-page-heading"><p className="dashboard-kicker dashboard-kicker--dark">Modération</p><h1>Offres et activités</h1><p className="text-muted">Publiez, fermez, annulez ou supprimez les contenus de la plateforme.</p></header>
      <section className="admin-data-section">
        <h2>Offres</h2>
        <div className="admin-dashboard__table">
          <table className="data-table" style={{ minWidth: 1050 }}>
            <thead><tr><th scope="col">Offre</th><th scope="col">Type</th><th scope="col">Date</th><th scope="col">Candidatures</th><th scope="col">Statut</th><th scope="col" style={{ textAlign: 'right' }}>Actions</th></tr></thead>
            <tbody>{offers.length === 0 ? <tr><td colSpan={6} className="text-muted">Aucune offre.</td></tr> : offers.map((offer) => <tr key={offer.id}>
              <td style={{ fontWeight: 600 }}>{offer.title}<div className="text-muted" style={{ fontSize: 13 }}>{offer.company.name} · {offer.city}</div></td>
              <td>{offerTypeLabels[offer.type] ?? offer.type}</td><td>{formatDate(offer.createdAt)}</td><td>{offer._count.applications}</td>
              <td><Badge tone={offerTone(offer.status)}>{offerLabel(offer.status)}</Badge></td>
              <td style={{ textAlign: 'right' }}><AdminModerationActions endpoint={`/api/admin/offers/${offer.id}`} actions={[{ label: 'Publier', status: 'PUBLISHED' }, { label: 'Fermer', status: 'CLOSED', variant: 'outline' }, { label: 'Brouillon', status: 'DRAFT', variant: 'outline' }]} canDelete /></td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="admin-data-section">
        <h2>Activités, concours et hackathons</h2>
        <div className="admin-dashboard__table">
          <table className="data-table" style={{ minWidth: 1050 }}>
            <thead><tr><th scope="col">Activité</th><th scope="col">Type</th><th scope="col">Date</th><th scope="col">Inscrits</th><th scope="col">Statut</th><th scope="col" style={{ textAlign: 'right' }}>Actions</th></tr></thead>
            <tbody>{activities.length === 0 ? <tr><td colSpan={6} className="text-muted">Aucune activité.</td></tr> : activities.map((activity) => <tr key={activity.id}>
              <td style={{ fontWeight: 600 }}>{activity.title}<div className="text-muted" style={{ fontSize: 13 }}>{activity.company.name} · {activity.location}</div></td>
              <td>{activityTypeLabels[activity.type] ?? activity.type}</td><td>{formatDate(activity.date)}</td><td>{activity._count.registrations}</td>
              <td><Badge tone={activity.status === 'PUBLISHED' ? 'solid' : 'dark'}>{activity.status === 'PUBLISHED' ? 'Publiée' : 'Annulée'}</Badge></td>
              <td style={{ textAlign: 'right' }}><AdminModerationActions endpoint={`/api/admin/activities/${activity.id}`} actions={[{ label: 'Publier', status: 'PUBLISHED' }, { label: 'Annuler', status: 'CANCELLED', variant: 'outline' }]} canDelete /></td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}
