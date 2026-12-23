import { routes } from '@/lib/routes';
import { db } from '@/lib/db';
import { Button, Chip, PageContainer, Pill } from '@/components/ui';
import { pathwayLevelLabels } from '@/lib/format';
import { certificationPreparations } from '@/lib/certifications/catalog';

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

export async function FormationsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string | string[]; level?: string | string[] }>;
}) {
  const params = (await searchParams) ?? {};
  const q = first(params.q);
  const levelParam = first(params.level).toUpperCase();
  const level = LEVELS.includes(levelParam as (typeof LEVELS)[number]) ? levelParam : '';

  const pathways = await db().pathway.findMany({
    where: {
      status: 'PUBLISHED',
      ...(level ? { level: level as (typeof LEVELS)[number] } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { company: { name: { contains: q, mode: 'insensitive' } } },
            ],
          }
        : {}),
    },
    include: {
      company: { select: { name: true } },
      creator: { select: { name: true } },
      _count: { select: { steps: true, enrollments: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <>
      <section style={{ background: 'var(--color-primary-soft)' }}>
        <PageContainer
          as="div"
          style={{ paddingTop: 'clamp(28px, 5vw, 56px)', paddingBottom: 'clamp(28px, 5vw, 56px)' }}
        >
          <p
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--color-primary-dark)',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Préparez votre avenir
          </p>
          <h1
            style={{
              fontSize: 'clamp(32px, 6vw, 44px)',
              fontWeight: 800,
              lineHeight: 1.1,
              marginTop: 10,
            }}
          >
            Formations pré-emploi
          </h1>
          <p
            style={{
              maxWidth: 640,
              marginTop: 16,
              fontSize: 'clamp(16px, 2.5vw, 18px)',
              lineHeight: 1.7,
              color: 'var(--color-ink-soft)',
            }}
          >
            Des parcours guidés pour acquérir les bases du monde professionnel, même sans
            expérience.
          </p>
        </PageContainer>
      </section>

      <PageContainer as="section" style={{ marginTop: 'clamp(28px, 4vw, 48px)' }}>
        <form
          method="get"
          action={routes.formations}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
        >
          <input
            className="input input-search-animated"
            style={{ flex: '2 1 260px' }}
            name="q"
            defaultValue={q}
            placeholder="Rechercher un parcours"
            aria-label="Rechercher un parcours"
          />
          <select className="input" name="level" defaultValue={level} aria-label="Niveau">
            <option value="">Tous les niveaux</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {pathwayLevelLabels[l]}
              </option>
            ))}
          </select>
          <Button type="submit" style={{ padding: '0 28px' }}>
            Filtrer
          </Button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
          <Chip
            href={routes.formations}
            aria-current={!level && !q ? 'true' : undefined}
            style={
              !level && !q
                ? { background: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }
                : undefined
            }
          >
            Tout
          </Chip>
          {LEVELS.map((l) => (
            <Chip
              key={l}
              href={{ pathname: routes.formations, query: { ...(q ? { q } : {}), level: l } }}
              aria-current={level === l ? 'true' : undefined}
              style={
                level === l
                  ? { background: 'var(--color-primary-soft)', borderColor: 'var(--color-primary)' }
                  : undefined
              }
            >
              {pathwayLevelLabels[l]}
            </Chip>
          ))}
        </div>

        <p className="text-muted" style={{ marginTop: 24 }}>
          {pathways.length} parcours{pathways.length > 1 ? 's' : ''}
        </p>

        {pathways.length === 0 ? (
          <div
            className="card"
            style={{
              marginTop: 8,
              padding: 'clamp(24px, 4vw, 40px)',
              textAlign: 'center',
              color: 'var(--color-muted)',
            }}
          >
            Aucun parcours disponible pour le moment.
          </div>
        ) : (
          <ul className="card-grid" style={{ marginTop: 8 }}>
            {pathways.map((p) => (
              <li key={p.id} className="listing-card">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <Pill>{pathwayLevelLabels[p.level] ?? p.level}</Pill>
                  <span className="text-muted" style={{ fontSize: 13 }}>
                    {p._count.steps} étape{p._count.steps > 1 ? 's' : ''}
                  </span>
                </div>
                <h2 className="listing-card__title" style={{ marginTop: 10 }}>
                  {p.title}
                </h2>
                <p className="text-muted" style={{ marginTop: 8, lineHeight: 1.7 }}>
                  {p.description.length > 160 ? `${p.description.slice(0, 160)}…` : p.description}
                </p>
                <p className="text-muted" style={{ marginTop: 10, fontSize: 14 }}>
                  Par {p.company?.name ?? p.creator.name} · {p._count.enrollments} inscrit
                  {p._count.enrollments > 1 ? 's' : ''}
                </p>
                <div className="listing-card__footer">
                  <span className="text-muted" style={{ fontSize: 13 }}>
                    Parcours guidé
                  </span>
                  <Button
                    href={routes.formationDetail(p.id)}
                    variant="outline"
                    style={{ padding: '8px 16px' }}
                  >
                    Voir le parcours
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PageContainer>

      <PageContainer as="section" className="certifications-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Préparation aux certifications</p>
            <h2>Préparez vos prochaines étapes</h2>
          </div>
        </div>
        <p className="text-muted certifications-intro">
          Ces fiches indiquent les compétences à travailler. Les organismes, dates, coûts et modalités
          d’examen seront affichés après validation par CAP EMPLOI.
        </p>
        <div className="certification-grid">
          {certificationPreparations.map((item) => (
            <article key={item.id} className="certification-card">
              <span>{item.domain}</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <p className="orientation-tags">{item.skills.join(' · ')}</p>
              <ol>{item.preparation.map((step) => <li key={step}>{step}</li>)}</ol>
            </article>
          ))}
        </div>
      </PageContainer>
    </>
  );
}
