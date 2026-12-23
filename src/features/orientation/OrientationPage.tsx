import Link from 'next/link';
import { Button, PageContainer } from '@/components/ui';
import { orientationCatalog } from '@/lib/orientation/catalog';
import { routes } from '@/lib/routes';

export function OrientationPage() {
  return (
    <>
      <section className="orientation-hero">
        <PageContainer>
          <p className="eyebrow">Orientation CAP EMPLOI</p>
          <h1>Explorez vos débouchés.</h1>
          <p>
            Découvrez des pistes de métiers, les compétences à développer et les prochaines étapes utiles pour votre filière.
            Ces contenus guident votre recherche ; ils ne garantissent pas une offre ou un recrutement.
          </p>
          <div className="orientation-hero__actions">
            <Button href={routes.signup}>Créer mon profil</Button>
            <Button href={routes.offers} variant="outline">Voir les offres</Button>
          </div>
        </PageContainer>
      </section>
      <PageContainer as="section" className="orientation-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Référentiel initial</p>
            <h2>Choisissez votre domaine</h2>
          </div>
          <Link href={routes.employability} className="text-link">Voir les concours et événements</Link>
        </div>
        <div className="orientation-grid">
          {orientationCatalog.map((field) => (
            <article key={field.id} className="orientation-card">
              <h3>{field.title}</h3>
              <p>{field.summary}</p>
              <div><strong>Métiers possibles</strong><ul>{field.occupations.map((item) => <li key={item}>{item}</li>)}</ul></div>
              <div><strong>Compétences à consolider</strong><p className="orientation-tags">{field.skills.join(' · ')}</p></div>
              <div><strong>Prochaines étapes</strong><ol>{field.nextSteps.map((item) => <li key={item}>{item}</li>)}</ol></div>
            </article>
          ))}
        </div>
      </PageContainer>
    </>
  );
}
