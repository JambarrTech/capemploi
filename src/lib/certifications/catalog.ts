export interface CertificationPreparation {
  id: string;
  title: string;
  domain: string;
  summary: string;
  skills: string[];
  preparation: string[];
}

/** Catalogue de préparation : les organismes et dates sont à valider avant publication officielle. */
export const certificationPreparations: CertificationPreparation[] = [
  {
    id: 'bureautique',
    title: 'Bureautique et outils collaboratifs',
    domain: 'Emploi et gestion',
    summary: 'Consolidez la production de documents, tableaux et présentations professionnels.',
    skills: ['Tableurs', 'Documents', 'Présentation'],
    preparation: ['Suivre un parcours de bases', 'S’entraîner sur des cas pratiques', 'Faire relire un exercice'],
  },
  {
    id: 'numerique',
    title: 'Compétences numériques fondamentales',
    domain: 'Numérique',
    summary: 'Préparez vos bases web, données et méthodes de travail numérique.',
    skills: ['Web', 'Données', 'Sécurité numérique'],
    preparation: ['Choisir un métier cible', 'Réaliser des mini-projets', 'Constituer un portfolio'],
  },
  {
    id: 'anglais',
    title: 'Anglais professionnel',
    domain: 'Langues',
    summary: 'Travaillez la compréhension et la communication utiles dans un contexte professionnel.',
    skills: ['Expression orale', 'Compréhension', 'Vocabulaire métier'],
    preparation: ['Évaluer son niveau', 'Pratiquer régulièrement', 'Simuler une présentation'],
  },
];
