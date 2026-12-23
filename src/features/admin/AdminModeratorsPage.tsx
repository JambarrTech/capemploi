import { db } from '@/lib/db';
import { Badge } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { ModeratorCreateForm } from './components/ModeratorCreateForm';
import { AdminModerationActions } from './components/AdminModerationActions';

export async function AdminModeratorsPage() {
  const moderators = await db().user.findMany({ where: { role: 'MODERATOR' }, orderBy: { createdAt: 'desc' }, take: 100 });
  return <>
    <header className="admin-page-heading"><p className="dashboard-kicker dashboard-kicker--dark">Accès délégué</p><h1>Modérateurs</h1><p className="text-muted">Ils peuvent examiner, masquer et supprimer les publications problématiques avec justification. Ils ne peuvent pas gérer les entreprises ni les comptes.</p></header>
    <div style={{ marginTop: 24, maxWidth: 620 }}><ModeratorCreateForm /></div>
    <h2 style={{ marginTop: 40, fontSize: 24 }}>Comptes modérateurs</h2>
    <div className="admin-dashboard__table" style={{ marginTop: 16 }}><table className="data-table" style={{ minWidth: 720 }}><thead><tr><th>Nom</th><th>E-mail</th><th>Créé le</th><th>Statut</th><th style={{ textAlign: 'right' }}>Accès</th></tr></thead><tbody>
      {moderators.length === 0 ? <tr><td colSpan={5} className="text-muted">Aucun modérateur.</td></tr> : moderators.map((moderator) => <tr key={moderator.id}><td style={{ fontWeight: 600 }}>{moderator.name}</td><td>{moderator.email}</td><td>{formatDate(moderator.createdAt)}</td><td><Badge tone={moderator.status === 'ACTIVE' ? 'solid' : 'dark'}>{moderator.status === 'ACTIVE' ? 'Actif' : 'Suspendu'}</Badge></td><td style={{ textAlign: 'right' }}><AdminModerationActions endpoint={`/api/admin/users/${moderator.id}`} actions={[{ label: 'Activer', status: 'ACTIVE' }, { label: 'Suspendre', status: 'SUSPENDED', variant: 'outline' }]} /></td></tr>)}
    </tbody></table></div>
  </>;
}
