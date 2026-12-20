import { db } from '@/lib/db';
import { Badge } from '@/components/ui';
import { pathwayLevelLabels, pathwayStatusLabels, pathwayStatusTones } from '@/lib/format';
import { AdminPathwayStatusForm } from './components/AdminPathwayStatusForm';

export async function AdminFormationsPage() {
  const pathways = await db().pathway.findMany({
    include: {
      creator: { select: { name: true } },
      company: { select: { name: true } },
      _count: { select: { steps: true, enrollments: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <>
      <div>
        <h1 style={{ fontSize: 32, fontWeight: 800 }}>Formations pré-emploi</h1>
        <p className="text-muted" style={{ marginTop: 4 }}>
          Modérez les parcours proposés sur la plateforme.
        </p>
      </div>

      <div style={{ overflowX: 'auto', marginTop: 20 }}>
        <table className="data-table" style={{ minWidth: 960 }}>
          <thead>
            <tr>
              <th scope="col">Parcours</th>
              <th scope="col">Auteur</th>
              <th scope="col">Niveau</th>
              <th scope="col">Étapes</th>
              <th scope="col">Inscrits</th>
              <th scope="col">Statut</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {pathways.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-muted">
                  Aucun parcours.
                </td>
              </tr>
            ) : (
              pathways.map((pathway) => (
                <tr key={pathway.id}>
                  <td style={{ fontWeight: 600 }}>
                    {pathway.title}
                    <div className="text-muted" style={{ fontSize: 13 }}>
                      {pathway.company?.name ?? 'CAP EMPLOI'}
                    </div>
                  </td>
                  <td>{pathway.creator.name}</td>
                  <td>{pathwayLevelLabels[pathway.level] ?? pathway.level}</td>
                  <td>{pathway._count.steps}</td>
                  <td>{pathway._count.enrollments}</td>
                  <td>
                    <Badge tone={pathwayStatusTones[pathway.status] ?? 'neutral'}>
                      {pathwayStatusLabels[pathway.status] ?? pathway.status}
                    </Badge>
                  </td>
                  <td>
                    <AdminPathwayStatusForm id={pathway.id} status={pathway.status} />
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
