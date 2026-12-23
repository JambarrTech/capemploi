import { db } from '@/lib/db';
import { Badge } from '@/components/ui';
import { formatDate, postCategoryLabels } from '@/lib/format';
import { AdminModerationActions } from './components/AdminModerationActions';

export async function AdminCommunityPage() {
  const posts = await db().post.findMany({
    include: { author: { select: { name: true, role: true } } },
    orderBy: [{ reports: 'desc' }, { createdAt: 'desc' }],
    take: 100,
  });
  return (
    <>
      <header className="admin-page-heading"><p className="dashboard-kicker dashboard-kicker--dark">Modération</p><h1>Communauté</h1><p className="text-muted">Masquez, rétablissez ou supprimez les publications signalées.</p></header>
      <div className="admin-dashboard__table">
        <table className="data-table" style={{ minWidth: 1060 }}>
          <thead><tr><th scope="col">Publication</th><th scope="col">Auteur</th><th scope="col">Catégorie</th><th scope="col">Signalements</th><th scope="col">Justification</th><th scope="col">Date</th><th scope="col">Statut</th><th scope="col" style={{ textAlign: 'right' }}>Actions</th></tr></thead>
          <tbody>{posts.length === 0 ? <tr><td colSpan={8} className="text-muted">Aucune publication.</td></tr> : posts.map((post) => <tr key={post.id}>
            <td style={{ fontWeight: 600 }}>{post.title}</td><td>{post.author.name}</td><td>{postCategoryLabels[post.category] ?? post.category}</td><td>{post.reports}</td><td style={{ maxWidth: 240 }}>{post.moderationReason ?? '—'}</td><td>{formatDate(post.createdAt)}</td>
            <td><Badge tone={post.status === 'PUBLISHED' ? 'solid' : 'dark'}>{post.status === 'PUBLISHED' ? 'Publiée' : 'Masquée'}</Badge></td>
            <td style={{ textAlign: 'right' }}><AdminModerationActions endpoint={`/api/admin/posts/${post.id}`} actions={[{ label: 'Conserver', status: 'PUBLISHED' }, { label: 'Masquer', status: 'HIDDEN', variant: 'outline' }]} canDelete requiresJustification /></td>
          </tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
