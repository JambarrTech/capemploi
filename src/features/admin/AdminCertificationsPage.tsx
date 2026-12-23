import { db } from '@/lib/db';
import { Badge } from '@/components/ui';
import {
  certificateStatusLabels,
  certificateStatusTones,
  formatDate,
} from '@/lib/format';
import { AdminCertificateActions } from './components/AdminCertificateActions';

export async function AdminCertificationsPage() {
  const [certificates, validCount, revokedCount] = await Promise.all([
    db().certificate.findMany({
      orderBy: { issuedAt: 'desc' },
      take: 500,
      select: {
        id: true,
        code: true,
        score: true,
        issuedAt: true,
        status: true,
        revokedAt: true,
        user: { select: { name: true, email: true } },
        pathway: {
          select: {
            title: true,
            company: { select: { name: true } },
          },
        },
      },
    }),
    db().certificate.count({ where: { status: 'VALID' } }),
    db().certificate.count({ where: { status: 'REVOKED' } }),
  ]);

  return (
    <>
      <div>
        <h1 style={{ fontSize: 32, fontWeight: 800 }}>Certifications</h1>
        <p className="text-muted" style={{ marginTop: 4 }}>
          Consultez les certificats délivrés et révoquez-les en cas de besoin.
        </p>
        <p className="text-muted" style={{ marginTop: 8, fontSize: 14 }}>
          {validCount} valide{validCount > 1 ? 's' : ''} · {revokedCount} révoqué
          {revokedCount > 1 ? 's' : ''}
        </p>
      </div>

      <div style={{ overflowX: 'auto', marginTop: 20 }}>
        <table className="data-table" style={{ minWidth: 980 }}>
          <thead>
            <tr>
              <th scope="col">Candidat</th>
              <th scope="col">Parcours</th>
              <th scope="col">Score</th>
              <th scope="col">Délivré le</th>
              <th scope="col">Code</th>
              <th scope="col">Statut</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {certificates.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-muted">
                  Aucun certificat délivré pour le moment.
                </td>
              </tr>
            ) : (
              certificates.map((certificate) => (
                <tr key={certificate.id}>
                  <td style={{ fontWeight: 600 }}>
                    {certificate.user.name}
                    <div className="text-muted" style={{ fontSize: 13, fontWeight: 400 }}>
                      {certificate.user.email}
                    </div>
                  </td>
                  <td>
                    {certificate.pathway.title}
                    <div className="text-muted" style={{ fontSize: 13 }}>
                      {certificate.pathway.company?.name ?? 'CAP EMPLOI'}
                    </div>
                  </td>
                  <td>{certificate.score} %</td>
                  <td>{formatDate(certificate.issuedAt)}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{certificate.code}</td>
                  <td>
                    <Badge tone={certificateStatusTones[certificate.status] ?? 'neutral'}>
                      {certificateStatusLabels[certificate.status] ?? certificate.status}
                    </Badge>
                    {certificate.status === 'REVOKED' && certificate.revokedAt && (
                      <div className="text-muted" style={{ fontSize: 12, marginTop: 4 }}>
                        le {formatDate(certificate.revokedAt)}
                      </div>
                    )}
                  </td>
                  <td>
                    <AdminCertificateActions
                      id={certificate.id}
                      status={certificate.status}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
