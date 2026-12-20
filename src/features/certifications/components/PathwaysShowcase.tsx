import Link from 'next/link';
import { db } from '@/lib/db';
import { Badge, Pill } from '@/components/ui';
import { routes } from '@/lib/routes';
import {
  certificateStatusTones,
  enrollmentStatusLabels,
  formatDate,
  pathwayLevelLabels,
} from '@/lib/format';

export async function PathwaysShowcase({
  userId,
  viewer = 'company',
}: {
  userId: string;
  viewer?: 'candidate' | 'company';
}) {
  const [certificates, enrollments, projects] = await Promise.all([
    db().certificate.findMany({
      where: { userId, status: 'VALID' },
      orderBy: { issuedAt: 'desc' },
      take: 20,
      select: {
        id: true,
        code: true,
        skills: true,
        issuedAt: true,
        pathway: {
          select: {
            title: true,
            company: { select: { name: true } },
          },
        },
      },
    }),
    db().pathwayEnrollment.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 20,
      select: {
        id: true,
        status: true,
        pathway: {
          select: {
            id: true,
            title: true,
            level: true,
            status: true,
            company: { select: { name: true } },
            creator: { select: { name: true } },
            _count: { select: { steps: true } },
          },
        },
        progress: { select: { completedAt: true } },
      },
    }),
    db().stepProgress.findMany({
      where: {
        enrollment: { userId },
        step: { type: 'PROJECT' },
        reviewStatus: 'VALIDATED',
      },
      orderBy: { updatedAt: 'desc' },
      take: 12,
      select: {
        id: true,
        submissionUrl: true,
        step: {
          select: {
            title: true,
            pathway: { select: { title: true } },
          },
        },
      },
    }),
  ]);

  const hasNothing =
    certificates.length === 0 && enrollments.length === 0 && projects.length === 0;

  return (
    <section aria-labelledby="pathways-showcase-title">
      <h2
        id="pathways-showcase-title"
        style={{ fontSize: 24, fontWeight: 700, marginTop: 36 }}
      >
        Parcours et réalisations
      </h2>

      {hasNothing ? (
        <p className="text-muted" style={{ marginTop: 12 }}>
          Aucun parcours ni réalisation à afficher pour le moment.
        </p>
      ) : (
        <div style={{ marginTop: 14, display: 'grid', gap: 20 }}>
          {certificates.length > 0 && (
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Certificats obtenus</h3>
              <ul
                style={{
                  listStyle: 'none',
                  margin: '10px 0 0',
                  padding: 0,
                  display: 'grid',
                  gap: 12,
                }}
              >
                {certificates.map((certificate) => (
                  <li key={certificate.id} className="card" style={{ padding: 18 }}>
                    <div
                      style={{
                        display: 'flex',
                        gap: 8,
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <p style={{ fontWeight: 700, fontSize: 17 }}>
                        {certificate.pathway.title}
                      </p>
                      <Badge tone={certificateStatusTones.VALID ?? 'solid'}>Valide</Badge>
                    </div>
                    <p className="text-muted" style={{ marginTop: 4, fontSize: 14 }}>
                      {certificate.pathway.company?.name ?? 'CAP EMPLOI'} · délivré le{' '}
                      {formatDate(certificate.issuedAt)} · code {certificate.code}
                    </p>
                    {certificate.skills.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {certificate.skills.map((skill) => (
                          <Pill key={skill}>{skill}</Pill>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }}>
                      <Link
                        href={routes.verification(certificate.code)}
                        style={{
                          color: 'var(--color-primary-dark)',
                          fontWeight: 600,
                          textDecoration: 'underline',
                          fontSize: 14,
                        }}
                      >
                        Vérifier ce certificat
                      </Link>
                      {viewer === 'candidate' && (
                        <a
                          href={`/api/certificates/${certificate.id}/pdf`}
                          style={{
                            color: 'var(--color-primary-dark)',
                            fontWeight: 600,
                            textDecoration: 'underline',
                            fontSize: 14,
                          }}
                        >
                          Télécharger le PDF
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {enrollments.length > 0 && (
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Parcours suivis</h3>
              <ul
                style={{
                  listStyle: 'none',
                  margin: '10px 0 0',
                  padding: 0,
                  display: 'grid',
                  gap: 10,
                }}
              >
                {enrollments.map((enrollment) => {
                  const total = enrollment.pathway._count.steps;
                  const done = enrollment.progress.filter((item) => item.completedAt).length;
                  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
                  const completed = enrollment.status === 'COMPLETED' || (total > 0 && done === total);
                  const issuer =
                    enrollment.pathway.company?.name ?? enrollment.pathway.creator.name;
                  return (
                    <li key={enrollment.id} className="card" style={{ padding: 16 }}>
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <p style={{ fontWeight: 700 }}>
                          {enrollment.pathway.status === 'PUBLISHED' ? (
                            <Link
                              href={routes.formationDetail(enrollment.pathway.id)}
                              style={{ textDecoration: 'underline' }}
                            >
                              {enrollment.pathway.title}
                            </Link>
                          ) : (
                            enrollment.pathway.title
                          )}
                        </p>
                        <Badge tone={completed ? 'solid' : 'soft'}>
                          {completed ? 'Terminé' : enrollmentStatusLabels[enrollment.status] ?? enrollment.status}
                        </Badge>
                      </div>
                      <p className="text-muted" style={{ marginTop: 4, fontSize: 14 }}>
                        {issuer} · {pathwayLevelLabels[enrollment.pathway.level] ?? enrollment.pathway.level} ·{' '}
                        {done}/{total} étapes ({percent} %)
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {projects.length > 0 && (
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Projets validés</h3>
              <ul
                style={{
                  listStyle: 'none',
                  margin: '10px 0 0',
                  padding: 0,
                  display: 'grid',
                  gap: 10,
                }}
              >
                {projects.map((project) => (
                  <li key={project.id} className="card" style={{ padding: 16 }}>
                    <p style={{ fontWeight: 700 }}>{project.step.title}</p>
                    <p className="text-muted" style={{ marginTop: 4, fontSize: 14 }}>
                      {project.step.pathway.title} · projet validé
                    </p>
                    {project.submissionUrl && (
                      <a
                        href={project.submissionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-block',
                          marginTop: 8,
                          color: 'var(--color-primary-dark)',
                          fontWeight: 600,
                          textDecoration: 'underline',
                          fontSize: 14,
                        }}
                      >
                        Voir le projet
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
