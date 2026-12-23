import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { PageContainer } from '@/components/ui';
import { formatDateLong } from '@/lib/format';

export default async function Page() {
  const user = await requireUser(['CANDIDATE']);
  const notifications = await db().notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 50 });
  return (
    <PageContainer as="section" style={{ paddingTop: 32, maxWidth: 900 }}>
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>Mes notifications</h1>
      <p className="text-muted" style={{ marginTop: 8 }}>Suivi de vos candidatures, activités et formations.</p>
      <ul style={{ listStyle: 'none', padding: 0, marginTop: 24, display: 'grid', gap: 12 }}>
        {notifications.length === 0 ? <li className="card" style={{ padding: 20 }}>Aucune notification pour le moment.</li> : notifications.map((notification) => (
          <li key={notification.id} className="card" style={{ padding: 20, borderLeft: notification.readAt ? undefined : '4px solid var(--color-accent)' }}>
            <strong>{notification.title}</strong>
            <p className="text-muted" style={{ marginTop: 6 }}>{notification.body}</p>
            <small className="text-muted">{formatDateLong(notification.createdAt)}</small>
          </li>
        ))}
      </ul>
    </PageContainer>
  );
}
