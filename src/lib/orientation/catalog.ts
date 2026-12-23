export interface OrientationPath {
  id: string;
  title: string;
  summary: string;
  skills: string[];
  occupations: string[];
  nextSteps: string[];
}

/** Référentiel initial, à faire valider et enrichir par les conseillers. */
export const orientationCatalog: OrientationPath[] = [
  {
    id: 'numerique',
    title: 'Numérique et informatique',
    summary: 'Des parcours pour concevoir des produits numériques, gérer des données ou accompagner les usages.',
    skills: ['Programmation', 'Résolution de problèmes', 'Communication', 'Portfolio de projets'],
    occupations: ['Développement web', 'Support informatique', 'Analyse de données junior', 'Design numérique'],
    nextSteps: ['Construire deux projets démontrables', 'Renforcer les bases web ou données', 'Préparer un CV orienté projets'],
  },
  {
    id: 'gestion',
    title: 'Gestion, commerce et entrepreneuriat',
    summary: 'Des débouchés autour de la vente, de la relation client, de l’organisation et de la création d’activité.',
    skills: ['Organisation', 'Relation client', 'Outils bureautiques', 'Expression écrite'],
    occupations: ['Assistant commercial', 'Chargé de clientèle', 'Assistant administratif', 'Entrepreneur junior'],
    nextSteps: ['Mettre en avant stages et projets', 'Pratiquer Excel et la rédaction professionnelle', 'Préparer un argumentaire de présentation'],
  },
  {
    id: 'industrie',
    title: 'Industrie, énergie et maintenance',
    summary: 'Des métiers techniques liés à la production, l’installation, la maintenance et la sécurité.',
    skills: ['Rigueur', 'Lecture de consignes', 'Diagnostic technique', 'Sécurité'],
    occupations: ['Technicien de maintenance', 'Électricien', 'Opérateur de production', 'Assistant qualité'],
    nextSteps: ['Documenter les réalisations pratiques', 'Identifier les habilitations utiles', 'Chercher un stage encadré'],
  },
  {
    id: 'construction',
    title: 'Bâtiment et travaux publics',
    summary: 'Des opportunités dans le chantier, les études, le suivi de travaux et les métiers spécialisés.',
    skills: ['Travail d’équipe', 'Mesure', 'Lecture de plans', 'Prévention des risques'],
    occupations: ['Dessinateur BTP junior', 'Chef d’équipe assistant', 'Technicien chantier', 'Métreur junior'],
    nextSteps: ['Valoriser les travaux pratiques', 'Consolider les règles de sécurité', 'Créer un portfolio de réalisations'],
  },
  {
    id: 'services',
    title: 'Hôtellerie, restauration et services',
    summary: 'Des expériences professionnalisantes autour de l’accueil, du service, de l’organisation et du tourisme.',
    skills: ['Accueil', 'Fiabilité', 'Langues', 'Gestion du temps'],
    occupations: ['Agent d’accueil', 'Serveur', 'Assistant événementiel', 'Réceptionniste junior'],
    nextSteps: ['Indiquer ses disponibilités', 'Travailler l’expression orale', 'Rechercher des stages saisonniers'],
  },
  {
    id: 'agriculture',
    title: 'Agriculture, environnement et développement durable',
    summary: 'Des métiers liés aux productions, à la transformation, au conseil et à la protection des ressources.',
    skills: ['Observation', 'Organisation', 'Pratiques terrain', 'Sensibilisation'],
    occupations: ['Technicien agricole', 'Animateur terrain', 'Assistant qualité', 'Conseiller environnement junior'],
    nextSteps: ['Décrire les expériences terrain', 'Mettre en avant les projets collectifs', 'Suivre les concours et appels à projets'],
  },
];
