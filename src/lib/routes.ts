/** Toutes les URL de l'application, au mǦme endroit. */
export const routes = {
  home: '/',
  offers: '/offres',
  offerDetail: (id: string) => `/offres/${id}`,
  employability: '/employabilite',
  orientation: '/debouches',
  formations: '/formations',
  formationDetail: (id: string) => `/formations/${id}`,
  community: '/communaute',
  enterprises: '/entreprises',
  signup: '/inscription',
  companyPending: '/inscription/en-attente',
  login: '/connexion',
  forgotPassword: '/mot-de-passe-oublie',
  resetPassword: '/reinitialiser-mot-de-passe',
<<<<<<< HEAD
  privacy: '/confidentialite',
  terms: '/conditions-utilisation',
  aiPolicy: '/politique-ia',
=======
  verification: (code: string) => `/verification/${encodeURIComponent(code)}`,
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
  candidate: {
    dashboard: '/candidat',
    profile: '/candidat/profil',
    notifications: '/candidat/notifications',
    newPost: '/candidat/nouvelle-publication',
    pathways: '/candidat/parcours',
    pathwayEvaluation: (id: string) => `/candidat/parcours/${id}/evaluation`,
    certificates: '/candidat/certificats',
    cvDiagnostic: '/candidat/diagnostic-cv',
  },
  company: {
    dashboard: '/entreprise',
    publishOffer: '/entreprise/publier-offre',
    manageOffer: (id: string) => `/entreprise/offres/${id}`,
    publishActivity: '/entreprise/publier-activite',
    manageActivity: (id: string) => `/entreprise/activites/${id}`,
    newPost: '/entreprise/nouvelle-publication',
    applications: '/entreprise/candidatures',
    applicantProfile: '/entreprise/candidatures/profil',
    pathways: '/entreprise/formations',
<<<<<<< HEAD
    managePathway: (id: string) => `/entreprise/formations/${id}`,
=======
    pathwayQuestions: (id: string) => `/entreprise/formations/${id}/questions`,
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
  },
  admin: {
    login: '/admin/connexion',
    dashboard: '/admin',
    companies: '/admin/entreprises',
    companyReview: '/admin/entreprises/dossier',
    users: '/admin/utilisateurs',
    moderators: '/admin/moderateurs',
    listings: '/admin/offres',
    formations: '/admin/formations',
    certifications: '/admin/certifications',
    community: '/admin/communaute',
    settings: '/admin/parametres',
  },
} as const;
