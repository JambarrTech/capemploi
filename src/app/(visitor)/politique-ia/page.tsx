import { PageContainer } from '@/components/ui';

export const metadata = { title: 'Politique IA' };

export default function Page() {
  return <PageContainer as="section" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 900 }}>
    <h1>Politique d’utilisation de l’IA</h1>
    <p className="text-muted" style={{ marginTop: 12 }}>Dernière mise à jour : 23 décembre 2026.</p>
    <h2 style={{ marginTop: 32 }}>Votre choix</h2><p>Le diagnostic IA est facultatif et nécessite un consentement explicite, révocable depuis le profil. Une orientation sans IA doit rester disponible.</p>
    <h2 style={{ marginTop: 24 }}>Protection et limites</h2><p>Les données personnelles identifiantes sont masquées avant l’analyse. L’IA ne décide jamais d’une embauche et ses recommandations doivent être comprises comme des pistes à vérifier.</p>
    <h2 style={{ marginTop: 24 }}>Transparence</h2><p>Les résultats doivent expliquer les compétences reconnues, les écarts, les sources métier et les limites du modèle. Les coûts, erreurs et biais font l’objet d’un suivi avant ouverture publique.</p>
  </PageContainer>;
}
