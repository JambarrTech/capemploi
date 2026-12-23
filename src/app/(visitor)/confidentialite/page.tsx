import { PageContainer } from '@/components/ui';

export const metadata = { title: 'Politique de confidentialité' };

export default function Page() {
  return <PageContainer as="section" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 900 }}>
    <h1>Politique de confidentialité</h1>
    <p className="text-muted" style={{ marginTop: 12 }}>Dernière mise à jour : 23 décembre 2026.</p>
    <h2 style={{ marginTop: 32 }}>Données traitées</h2><p>CAP EMPLOI traite les données de compte, profil, candidature, formation et, si vous l’autorisez, les informations nécessaires à l’orientation. Les CV déposés sont des documents privés.</p>
    <h2 style={{ marginTop: 24 }}>Finalités et accès</h2><p>Les données servent à fournir l’emploi, la formation, les candidatures et la sécurité du service. Les recruteurs n’accèdent qu’aux informations que vous leur transmettez dans le parcours de candidature.</p>
    <h2 style={{ marginTop: 24 }}>Conservation, droits et sécurité</h2><p>Vous pouvez demander l’accès, la rectification, la suppression ou l’export de vos données. Les opérations sensibles sont journalisées ; les CV sont stockés dans un espace privé et les liens de téléchargement expirent.</p>
    <h2 style={{ marginTop: 24 }}>Contact</h2><p>Avant ouverture publique, renseignez ici l’identité du responsable de traitement, l’adresse de contact et la durée de conservation validée juridiquement.</p>
  </PageContainer>;
}
