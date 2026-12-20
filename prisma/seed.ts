import { config } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client';

config({ path: ['.env.local', '.env'] });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL est manquant. Renseignez jobsinc-web/.env.local.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const passwordHash = await hash('Password123!', 12);

  // Admin
  await prisma.user.upsert({
    where: { email: 'admin@jobsinc.sn' },
    update: { name: 'Admin JobsInc', role: 'ADMIN', status: 'ACTIVE', passwordHash },
    create: {
      email: 'admin@jobsinc.sn',
      name: 'Admin JobsInc',
      role: 'ADMIN',
      status: 'ACTIVE',
      passwordHash,
    },
  });

  // Candidat
  const candidate = await prisma.user.upsert({
    where: { email: 'candidat@jobsinc.sn' },
    update: {
      name: 'Awa Diop',
      role: 'CANDIDATE',
      status: 'ACTIVE',
      passwordHash,
      city: 'Dakar',
      headline: 'Développeuse web junior',
      bio: 'Passionnée par le numérique et la création de produits utiles.',
    },
    create: {
      email: 'candidat@jobsinc.sn',
      name: 'Awa Diop',
      role: 'CANDIDATE',
      status: 'ACTIVE',
      passwordHash,
      city: 'Dakar',
      headline: 'Développeuse web junior',
      bio: 'Passionnée par le numérique et la création de produits utiles.',
      skills: ['React', 'TypeScript', 'Communication'],
    },
  });

  // Entreprise vérifiée
  const companyOwner = await prisma.user.upsert({
    where: { email: 'entreprise@jobsinc.sn' },
    update: { name: 'Jambarr Tech', role: 'COMPANY', status: 'ACTIVE', passwordHash, phone: '+221770000001' },
    create: {
      email: 'entreprise@jobsinc.sn',
      name: 'Jambarr Tech',
      role: 'COMPANY',
      status: 'ACTIVE',
      passwordHash,
      phone: '+221770000001',
    },
  });

  const company = await prisma.company.upsert({
    where: { ownerId: companyOwner.id },
    update: {
      name: 'Jambarr Tech',
      ninea: 'NINEA-TEST-001',
      sector: 'Numérique',
      city: 'Dakar',
      status: 'VERIFIED',
      verifiedAt: new Date(),
    },
    create: {
      ownerId: companyOwner.id,
      name: 'Jambarr Tech',
      ninea: 'NINEA-TEST-001',
      sector: 'Numérique',
      city: 'Dakar',
      website: 'https://jobsinc.sn',
      description: "Entreprise tech qui accompagne l'insertion professionnelle des jeunes au Sénégal.",
      status: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  // Entreprise en attente
  const pendingOwner = await prisma.user.upsert({
    where: { email: 'pending@jobsinc.sn' },
    update: { name: 'Sénégal Services', role: 'COMPANY', status: 'ACTIVE', passwordHash, phone: '+221770000002' },
    create: {
      email: 'pending@jobsinc.sn',
      name: 'Sénégal Services',
      role: 'COMPANY',
      status: 'ACTIVE',
      passwordHash,
      phone: '+221770000002',
    },
  });

  await prisma.company.upsert({
    where: { ownerId: pendingOwner.id },
    update: {
      name: 'Sénégal Services',
      ninea: 'NINEA-TEST-002',
      sector: 'Services',
      city: 'Thiès',
      status: 'PENDING',
      verifiedAt: null,
    },
    create: {
      ownerId: pendingOwner.id,
      name: 'Sénégal Services',
      ninea: 'NINEA-TEST-002',
      sector: 'Services',
      city: 'Thiès',
      description: "Entreprise de services en attente de vérification.",
      status: 'PENDING',
    },
  });

  const company2Owner = await prisma.user.upsert({
    where: { email: 'contact@teranga.sn' },
    update: { name: 'Teranga Digital', role: 'COMPANY', status: 'ACTIVE', passwordHash, phone: '+221770000003' },
    create: {
      email: 'contact@teranga.sn',
      name: 'Teranga Digital',
      role: 'COMPANY',
      status: 'ACTIVE',
      passwordHash,
      phone: '+221770000003',
    },
  });

  const company2 = await prisma.company.upsert({
    where: { ownerId: company2Owner.id },
    update: {
      name: 'Teranga Digital',
      ninea: 'NINEA-TEST-003',
      sector: 'Numérique',
      city: 'Dakar',
      status: 'VERIFIED',
      verifiedAt: new Date(),
    },
    create: {
      ownerId: company2Owner.id,
      name: 'Teranga Digital',
      ninea: 'NINEA-TEST-003',
      sector: 'Numérique',
      city: 'Dakar',
      description: 'Agence digitale sénégalaise spécialisée en produits web et mobile.',
      status: 'VERIFIED',
      verifiedAt: new Date(),
    },
  });

  // Offres (données réelles en base)
  const offers = [
    {
      id: 'seed-offer-1',
      companyId: company.id,
      title: 'Développeur(se) Frontend React',
      type: 'EMPLOI' as const,
      city: 'Dakar',
      description: "Vous participerez au développement d'interfaces web modernes pour nos clients. Travail en équipe, code review et bonnes pratiques.",
      profile: "Maîtrise de JavaScript/TypeScript, React, HTML/CSS. 1 à 2 ans d'expérience souhaités.",
      conditions: 'CDI, hybride, tickets restaurant.',
      salary: '400 000 - 600 000 FCFA',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-2',
      companyId: company.id,
      title: 'Stage Marketing Digital',
      type: 'STAGE' as const,
      city: 'Dakar',
      description: "Accompagnez l'équipe marketing sur les campagnes digitales, les réseaux sociaux et l'analyse des performances.",
      profile: 'Étudiant(e) en marketing/communication, curieux(se) et créatif(ve).',
      conditions: 'Stage 3 mois, gratification mensuelle.',
      salary: '100 000 FCFA',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-3',
      companyId: company2.id,
      title: 'Designer UI/UX Junior',
      type: 'EMPLOI' as const,
      city: 'Dakar',
      description: "Concevez des interfaces claires et accessibles pour des produits web et mobile utilisés au Sénégal.",
      profile: 'Maîtrise de Figma, sens du détail, connaissance des parcours utilisateurs.',
      conditions: 'CDI, présentiel à Dakar.',
      salary: '350 000 - 500 000 FCFA',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-4',
      companyId: company2.id,
      title: 'Développeur(se) Full-Stack Next.js',
      type: 'EMPLOI' as const,
      city: 'Saint-Louis',
      description: "Participez au développement de la plateforme JobsInc : fonctionnalités produit, API, et qualité.",
      profile: 'Bonne base React/Next.js, Node.js, SQL. Autonomie et rigueur.',
      conditions: 'CDI, remote possible depuis le Sénégal.',
      salary: '500 000 - 800 000 FCFA',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-5',
      companyId: company.id,
      title: 'Community Manager',
      type: 'FREELANCE' as const,
      city: 'Thiès',
      description: "Gérez la présence en ligne de Jambarr Tech et animez la communauté autour de nos programmes.",
      profile: 'Excellente communication, maîtrise des réseaux sociaux, créativité.',
      conditions: 'Freelance, mission 6 mois renouvelable.',
      salary: '200 000 - 300 000 FCFA / mois',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-6',
      companyId: company2.id,
      title: 'Stage Développeur(se) Mobile',
      type: 'STAGE' as const,
      city: 'Dakar',
      description: "Rejoignez l'équipe produit pour contribuer à une application mobile orientée emploi.",
      profile: "Bases en React Native ou Flutter. Envie d'apprendre en équipe.",
      conditions: 'Stage 6 mois, encadrement technique.',
      salary: '150 000 FCFA',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-7',
      companyId: company.id,
      title: 'Assistant(e) RH & Recrutement',
      type: 'ALTERNANCE' as const,
      city: 'Dakar',
      description: "Appuyez l'équipe RH sur le tri des candidatures, la planification des entretiens et le suivi des talents.",
      profile: 'Formation RH/gestion, organisation, bon relationnel.',
      conditions: 'Alternance 12 mois.',
      salary: 'À discuter',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-8',
      companyId: company2.id,
      title: 'Data Analyst Junior',
      type: 'EMPLOI' as const,
      city: 'Dakar',
      description: "Analysez les données produit pour aider l'équipe à prendre de meilleures décisions.",
      profile: 'SQL, Excel/Sheets, notions de BI. Curiosité et rigueur.',
      conditions: 'CDI, hybride.',
      salary: '450 000 - 650 000 FCFA',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-9',
      companyId: company.id,
      title: 'Chargé(e) de Support Client',
      type: 'EMPLOI' as const,
      city: 'Ziguinchor',
      description: "Accompagnez les utilisateurs de JobsInc et remontez les besoins terrain à l'équipe produit.",
      profile: 'Aisance relationnelle, français clair, sens du service.',
      conditions: 'CDD 12 mois.',
      salary: '250 000 - 350 000 FCFA',
      status: 'PUBLISHED' as const,
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      id: 'seed-offer-10',
      companyId: company2.id,
      title: 'Chef(fe) de Projet Digital',
      type: 'EMPLOI' as const,
      city: 'Dakar',
      description: "Pilotez des projets web de bout en bout avec les équipes design, tech et métier.",
      profile: 'Expérience en gestion de projet, communication, méthode agile.',
      conditions: 'CDI.',
      salary: '700 000 - 1 000 000 FCFA',
      status: 'CLOSED' as const,
      deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const offer of offers) {
    await prisma.offer.upsert({
      where: { id: offer.id },
      update: {
        companyId: offer.companyId,
        title: offer.title,
        type: offer.type,
        city: offer.city,
        description: offer.description,
        profile: offer.profile,
        conditions: offer.conditions,
        salary: offer.salary,
        status: offer.status,
        deadline: offer.deadline,
      },
      create: offer,
    });
  }

  // Post communauté
  await prisma.post.upsert({
    where: { id: 'seed-post-1' },
    update: {},
    create: {
      id: 'seed-post-1',
      authorId: candidate.id,
      category: 'QUESTION',
      title: 'Comment préparer un entretien technique ?',
      content:
        "Bonjour la communauté ! Je passe bientôt un entretien pour un poste de développeuse junior. Avez-vous des conseils ?",
      status: 'PUBLISHED',
    },
  });

  // Activité
  await prisma.activity.upsert({
    where: { id: 'seed-activity-1' },
    update: {},
    create: {
      id: 'seed-activity-1',
      companyId: company.id,
      title: 'Atelier : Réussir son CV tech',
      type: 'ATELIER',
      description: 'Un atelier pratique pour construire un CV clair et efficace pour les métiers du numérique.',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      location: 'Dakar, Plateau',
      capacity: 30,
      status: 'PUBLISHED',
    },
  });

  // Parcours pré-emploi
  await prisma.pathway.upsert({
    where: { id: 'seed-pathway-1' },
    update: {
      title: 'Découvrir le monde professionnel',
      description: "Un parcours pour comprendre les bases du travail en entreprise : posture, communication, CV et préparation à l'entretien.",
      level: 'BEGINNER',
      passingScore: 80,
      skills: [
        'Communication professionnelle',
        'Rédaction de CV',
        'Présentation de soi',
        'Préparation aux entretiens',
        'Travail en équipe',
      ],
      status: 'PUBLISHED',
      creatorId: companyOwner.id,
      companyId: company.id,
      publishedAt: new Date(),
    },
    create: {
      id: 'seed-pathway-1',
      title: 'Découvrir le monde professionnel',
      description: "Un parcours pour comprendre les bases du travail en entreprise : posture, communication, CV et préparation à l'entretien.",
      level: 'BEGINNER',
      passingScore: 80,
      skills: [
        'Communication professionnelle',
        'Rédaction de CV',
        'Présentation de soi',
        'Préparation aux entretiens',
        'Travail en équipe',
      ],
      status: 'PUBLISHED',
      creatorId: companyOwner.id,
      companyId: company.id,
      publishedAt: new Date(),
      steps: {
        create: [
          { position: 1, type: 'LESSON', title: 'Comprendre les attentes en entreprise', content: 'Découvrez les codes de base : ponctualité, communication, respect des consignes et travail en équipe.' },
          { position: 2, type: 'WORKSHOP', title: 'Préparer son CV', content: 'Construisez un CV simple et clair mettant en valeur vos compétences, projets scolaires et engagements.', activityId: 'seed-activity-1' },
          { position: 3, type: 'PROJECT', title: 'Rédiger sa présentation professionnelle', content: "Rédigez un court texte de présentation (5 à 8 lignes) pour vous présenter à un recruteur. Déposez le lien ou le texte de votre rendu." },
          { position: 4, type: 'INTERVIEW_SIM', title: "Simuler un entretien d'embauche", content: 'Préparez des réponses aux questions fréquentes : présentez-vous, vos forces, un exemple de travail en équipe.' },
        ],
      },
    },
  });

  await prisma.pathway.upsert({
    where: { id: 'seed-pathway-2' },
    update: {
      title: 'Premiers pas dans le numérique',
      description: 'Un parcours pratique pour démarrer dans les métiers du numérique avec des habitudes de travail professionnelles.',
      level: 'BEGINNER',
      passingScore: 80,
      skills: [
        'Connaissance des métiers du numérique',
        "Création d'un portfolio",
        'Collaboration en équipe',
        'Communication écrite',
      ],
      status: 'PUBLISHED',
      creatorId: companyOwner.id,
      companyId: company.id,
      publishedAt: new Date(),
    },
    create: {
      id: 'seed-pathway-2',
      title: 'Premiers pas dans le numérique',
      description: 'Un parcours pratique pour démarrer dans les métiers du numérique avec des habitudes de travail professionnelles.',
      level: 'BEGINNER',
      passingScore: 80,
      skills: [
        'Connaissance des métiers du numérique',
        "Création d'un portfolio",
        'Collaboration en équipe',
        'Communication écrite',
      ],
      status: 'PUBLISHED',
      creatorId: companyOwner.id,
      companyId: company.id,
      publishedAt: new Date(),
      steps: {
        create: [
          { position: 1, type: 'LESSON', title: 'Panorama des métiers du numérique', content: 'Explorez les rôles principaux : développement, design, data, support et gestion de produit.' },
          { position: 2, type: 'PROJECT', title: 'Créer un mini portfolio', content: "Créez une page ou un document présentant un projet (école, personnel ou associatif). Soumettez le lien ou une description." },
          { position: 3, type: 'WORKSHOP', title: 'Collaborer avec une équipe', content: 'Apprenez les bases de la collaboration : messages clairs, suivi des tâches et retours constructifs.' },
        ],
      },
    },
  });

  // Questions d'évaluation (5 questions d'exemple pour le parcours 1)
  const questions = [
    {
      id: 'seed-question-1',
      statement: "Que devez-vous faire en arrivant à un entretien d'embauche ?",
      options: [
        'Arriver en retard pour montrer son détachement',
        "Téléphoner pendant l'attente",
        'Arriver quelques minutes en avance et saluer le recruteur',
        'Ne pas préparer ses réponses',
      ],
      correctIndex: 2,
      explanation:
        "La ponctualité et la courtoisie donnent une première impression professionnelle. Mieux vaut arriver un peu en avance et préparer ses réponses.",
    },
    {
      id: 'seed-question-2',
      statement: 'Dans un CV, quel élément est le plus utile pour démontrer une compétence ?',
      options: [
        'Le nombre de loisirs pratiqués',
        'Une expérience ou un projet concret avec un résultat',
        'La couleur du papier',
        'Le nom du quartier',
      ],
      correctIndex: 1,
      explanation:
        'Une expérience ou un projet décrit précisément, avec le résultat obtenu, prouve concrètement la compétence au recruteur.',
    },
    {
      id: 'seed-question-3',
      statement: "Pendant une réunion d'équipe, quelle attitude favorise la collaboration ?",
      options: [
        'Écouter, poser des questions et reformuler',
        'Couper la parole systématiquement',
        'Ignorer les messages des collègues',
        'Imposer son idée sans explication',
      ],
      correctIndex: 0,
      explanation:
        'Écouter activement et reformuler permet de comprendre les besoins de chacun et de construire une décision commune.',
    },
    {
      id: 'seed-question-4',
      statement: "Comment réagir face à une consigne professionnelle que l'on n'a pas comprise ?",
      options: [
        "Faire semblant d'avoir compris",
        'Abandonner la tâche',
        'Attendre sans rien dire',
        'Poser une question précise pour clarifier',
      ],
      correctIndex: 3,
      explanation:
        'Demander une clarification précise évite les erreurs et fait avancer le travail plus sûrement.',
    },
    {
      id: 'seed-question-5',
      statement: "Pourquoi faut-il relire son message avant de l'envoyer à un recruteur ?",
      options: [
        "Pour ajouter le plus d'émojis possible",
        "Pour vérifier l'orthographe, le ton et les informations",
        'Pour rallonger le texte',
        "Pour masquer l'objet du message",
      ],
      correctIndex: 1,
      explanation:
        'La relecture permet de corriger les fautes et de vérifier que le message est clair, respectueux et complet.',
    },
  ];

  for (const question of questions) {
    await prisma.question.upsert({
      where: { id: question.id },
      update: {
        pathwayId: 'seed-pathway-1',
        statement: question.statement,
        options: question.options,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
      },
      create: {
        ...question,
        pathwayId: 'seed-pathway-1',
      },
    });
  }

  console.log('Seed terminé.');
  console.log('Comptes de démonstration :');
  console.log('- Admin      : admin@jobsinc.sn / Password123!');
  console.log('- Candidat   : candidat@jobsinc.sn / Password123!');
  console.log('- Entreprise : entreprise@jobsinc.sn / Password123! (vérifiée)');
  console.log('- Entreprise : pending@jobsinc.sn / Password123! (en attente)');
}

main()
  .catch((e) => {
    console.error('Erreur seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
