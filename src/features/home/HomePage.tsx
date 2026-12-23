import Link from 'next/link';
import { routes } from '@/lib/routes';
import { getHomeData } from '@/lib/public-data';
import { Button, PageContainer, Reveal, StatCard } from '@/components/ui';
import { FaqItem } from '@/features/home/components/FaqItem';
import { HighlightItem } from '@/features/home/components/HighlightItem';
import { OffersCarousel } from '@/features/home/OffersCarousel';
import { StepItem } from '@/features/home/components/StepItem';
import { candidateSteps, companySteps, faqs, highlights, partners } from '@/data/home';
import { initialsFor, offerTypeLabels, relativeTime } from '@/lib/format';

// `unstable_cache` sérialise les objets Date en chaînes entre deux requêtes.
// La page accepte donc les deux représentations sans supposer une méthode Date.
function toIso(value: Date | string): string {
  return new Date(value).toISOString();
}

export async function HomePage() {
  const { offers, offersCount, companiesCount, candidatesCount, applicationsCount } = await getHomeData();

  const stats = [
    { value: String(offersCount), label: 'Offres publiées' },
    { value: String(companiesCount), label: 'Entreprises vérifiées' },
    { value: String(candidatesCount), label: 'Candidats inscrits' },
    { value: String(applicationsCount), label: 'Candidatures envoyées' },
  ];

  return (
    <>
      <section className="cap-hero cap-hero--prototype">
        <PageContainer as="div" className="cap-hero__inner">
          <Reveal>
<<<<<<< HEAD
            <div className="cap-hero__prototype-copy">
              <p className="cap-eyebrow cap-eyebrow--light">EMPLOI, STAGE, ALTERNANCE, FREELANCE</p>
              <h1>
                Décrochez votre<br /><em>premier stage</em>
              </h1>
              <p className="cap-hero__description">
                Des offres d&apos;entreprises vérifiées, des formations pour progresser et des
                opportunités concrètes pour construire votre avenir.
              </p>
              <form action={routes.offers} method="get" className="cap-hero-search" role="search">
                <input name="q" type="search" placeholder="Métier, entreprise, mot-clé" aria-label="Métier, entreprise, mot-clé" />
                <select name="type" aria-label="Type de contrat" defaultValue="">
                  <option value="">Tous les types</option>
                  <option value="EMPLOI">Emploi</option>
                  <option value="STAGE">Stage</option>
                  <option value="ALTERNANCE">Alternance</option>
                  <option value="FREELANCE">Freelance</option>
                  <option value="JOB_ETUDIANT">Job étudiant</option>
                </select>
                <input name="city" placeholder="Ville" aria-label="Ville" />
                <Button type="submit">Rechercher</Button>
              </form>
              <div className="cap-hero-chips" aria-label="Accès rapides">
                <Link href={`${routes.offers}?type=STAGE`}>Stages</Link>
                <Link href={`${routes.offers}?type=EMPLOI`}>Emplois</Link>
                <Link href={routes.formations}>Formations</Link>
                <Link href={routes.employability}>Événements</Link>
              </div>
            </div>
=======
            <h1
              style={{
                maxWidth: 760,
                fontSize: 'clamp(36px,6vw,60px)',
                fontWeight: 800,
                lineHeight: 1.05,
              }}
            >
              Donnez un cap à votre parcours.
            </h1>
            <p style={{ maxWidth: 560, marginTop: 20, fontSize: 'clamp(15px, 2.5vw, 18px)' }}>
              Des offres vérifiées, des entreprises contrôlées par NINEA, et une préparation concrète pour décrocher votre premier emploi.
            </p>
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
          </Reveal>
        </PageContainer>
      </section>

      <section className="cap-trust-strip" aria-label="Les engagements CAP EMPLOI">
        <PageContainer as="div" className="cap-trust-strip__inner">
          <div><strong>Offres fiables</strong><span>Entreprises contrôlées</span></div>
          <div><strong>Préparation</strong><span>Formations pré-emploi</span></div>
          <div><strong>Progression</strong><span>Suivi des candidatures</span></div>
          <div><strong>Reconnaissance</strong><span>Certificats vérifiables</span></div>
        </PageContainer>
      </section>

      <PageContainer as="section" className="cap-offers-section">
        <div className="cap-section-heading">
          <div>
            <p className="cap-eyebrow">OPPORTUNITÉS</p>
            <h2>Les dernières <em>offres.</em></h2>
            <p>Stage, emploi, alternance ou freelance : faites le prochain pas.</p>
          </div>
          <Link
            href={routes.offers}
            className="cap-text-link"
          >
            Toutes les offres <span aria-hidden="true">→</span>
          </Link>
        </div>
        {offers.length === 0 ? (
          <p className="text-muted" style={{ marginTop: 24 }}>
            Aucune offre publiée pour le moment. Revenez bientôt.
          </p>
        ) : (
          <OffersCarousel
            offers={offers.map((item) => ({
              id: item.id,
              title: item.title,
              type: item.type,
              typeLabel: offerTypeLabels[item.type] ?? item.type,
              city: item.city,
              company: item.company.name,
              initials: initialsFor(item.company.name),
              postedAgo: relativeTime(item.createdAt),
              verified: item.company.status === 'VERIFIED',
              createdAt: toIso(item.createdAt),
              isClosed: item.status === 'CLOSED',
              deadline: item.deadline ? toIso(item.deadline) : null,
            }))}
          />
        )}
      </PageContainer>

      <PageContainer as="section" style={{ marginTop: 'clamp(56px, 9vw, 96px)' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <h2 style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 700, lineHeight: 1.2 }}>
            Se former et se faire connaître
          </h2>
        </div>
        <ul className="activity-highlights">
          {highlights.map((item) => (
            <HighlightItem key={item.title} {...item} />
          ))}
        </ul>
      </PageContainer>

      <PageContainer as="section" style={{ marginTop: 'clamp(56px, 9vw, 96px)' }}>
        <h2 style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 700 }}>Comment ça marche</h2>
        <div
          style={{
            marginTop: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 300px),1fr))',
            gap: '40px 64px',
          }}
        >
          <div>
            <h3 style={{ fontSize: 22, fontWeight: 700 }}>Pour les candidats</h3>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {candidateSteps.map((item, index) => (
                <StepItem key={item.text} {...item} number={index + 1} />
              ))}
            </div>
          </div>
          <div>
            <h3 style={{ fontSize: 22, fontWeight: 700 }}>Pour les entreprises</h3>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {companySteps.map((item, index) => (
                <StepItem key={item.text} {...item} number={index + 1} />
              ))}
            </div>
          </div>
        </div>
      </PageContainer>

      <PageContainer as="section" style={{ marginTop: 'clamp(56px, 9vw, 96px)' }}>
        <h2 style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 700 }}>
          Questions fréquentes
        </h2>
        <div style={{ marginTop: 24, borderBottom: '1px solid var(--color-border)' }}>
          {faqs.map((item) => (
            <FaqItem key={item.question} {...item} />
          ))}
        </div>
      </PageContainer>

      <PageContainer as="section" style={{ marginTop: 'clamp(56px, 9vw, 96px)' }}>
        <div
          style={{
            background: 'var(--color-primary-soft)',
            borderRadius: 16,
            padding: 'clamp(24px, 5vw, 40px)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div style={{ maxWidth: 600 }}>
            <h2 style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 700 }}>Vous recrutez ?</h2>
            <p style={{ marginTop: 12, fontSize: 'clamp(15px, 2.5vw, 18px)' }}>
              Inscrivez votre entreprise avec son NINEA. Une fois le dossier vérifié, vous publiez
              offres, stages et activités.
            </p>
          </div>
          <Button href={routes.signup}>Créer le compte entreprise</Button>
        </div>
      </PageContainer>

      <PageContainer as="section" className="section-block" aria-labelledby="chiffres-title">
        <div className="section-block__heading">
          <h2 id="chiffres-title" className="section-block__title">CAP EMPLOI en chiffres</h2>
          <p className="section-block__subtitle">
            Une plateforme qui grandit avec la communauté emploi au Sénégal.
          </p>
        </div>
        <div className="stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.label} value={stat.value} label={stat.label} />
          ))}
        </div>
      </PageContainer>

      <section className="partners-section" aria-labelledby="partners-title">
        <PageContainer>
          <h2 id="partners-title" style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 700 }}>
            Ils nous font confiance
          </h2>
          <p
            style={{
              marginTop: 12,
              fontSize: 'clamp(15px, 2.5vw, 18px)',
              color: 'var(--color-muted)',
              maxWidth: 720,
            }}
          >
            Des entreprises et structures qui accompagnent l&apos;emploi des talents au Sénégal.
          </p>
        </PageContainer>
        <div className="partners-marquee" aria-label="Partenaires">
          <div className="partners-track">
            {[...partners, ...partners].map((partner, index) => (
              <article
                key={`${partner.name}-${index}`}
                className="partner-card"
                aria-hidden={index >= partners.length}
                data-duplicate={index >= partners.length ? 'true' : undefined}
              >
                <span className="partner-card__mark" aria-hidden="true">
                  {initialsFor(partner.name)}
                </span>
                <div>
                  <p className="partner-card__name">{partner.name}</p>
                  <p className="partner-card__sector">{partner.sector}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
