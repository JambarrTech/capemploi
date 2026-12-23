import { PageContainer } from '@/components/ui';

export const metadata = { title: 'Conditions d’utilisation' };

export default function Page() {
  return <PageContainer as="section" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 900 }}>
    <h1>Conditions d’utilisation</h1>
    <p className="text-muted" style={{ marginTop: 12 }}>Dernière mise à jour : 23 décembre 2026.</p>
    <h2 style={{ marginTop: 32 }}>Règles de publication</h2><p>Les entreprises sont responsables de l’exactitude, de la légalité et de la non-discrimination de leurs offres. Les contenus peuvent être modérés, masqués ou supprimés.</p>
    <h2 style={{ marginTop: 24 }}>Comptes et sécurité</h2><p>Chaque utilisateur protège ses identifiants et signale sans délai tout accès suspect. Il est interdit de contourner les contrôles d’accès ou de collecter des données d’autres utilisateurs.</p>
    <h2 style={{ marginTop: 24 }}>Limites du service</h2><p>CAP EMPLOI facilite la mise en relation et l’orientation ; il ne garantit ni emploi, ni admission, ni certification.</p>
  </PageContainer>;
}
