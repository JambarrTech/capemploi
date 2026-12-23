import Link from 'next/link';
import { routes } from '@/lib/routes';
import { PageContainer } from '@/components/ui';

/** Pied de page commun : l'espacement au-dessus est géré par `.site-footer`. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <PageContainer as="div" className="site-footer__inner">
        <div className="site-footer__about">
          <p className="site-footer__brand">CAP EMPLOI</p>
          <p className="text-muted" style={{ marginTop: 8 }}>
            La plateforme qui relie candidats et entreprises, et prépare les étudiants à leur premier
            emploi.
          </p>
        </div>
        <nav className="site-footer__nav">
          <Link href={routes.offers}>Offres</Link>
          <Link href={routes.login}>Espace étudiant / élève</Link>
          <Link href={routes.signup}>Espace entreprise</Link>
          <Link href={routes.privacy}>Confidentialité</Link>
          <Link href={routes.terms}>Conditions</Link>
          <Link href={routes.aiPolicy}>Politique IA</Link>
          <Link href={routes.admin.login}>Administration</Link>
        </nav>
      </PageContainer>
    </footer>
  );
}
