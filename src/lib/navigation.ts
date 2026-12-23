import { routes } from './routes';

export interface NavItem {
  label: string;
  href: string;
  /** Préfixes d’URL pour lesquels le lien est actif. */
  matches: readonly string[];
}

/** Navigation courte : les liens secondaires restent accessibles depuis les pages. */
export const visitorNav: NavItem[] = [
  { label: 'Accueil', href: routes.home, matches: [routes.home] },
  { label: 'Offres', href: routes.offers, matches: [routes.offers] },
  { label: 'Débouchés', href: routes.orientation, matches: [routes.orientation] },
  { label: 'Formations', href: routes.formations, matches: [routes.formations] },
  { label: 'Événements', href: routes.employability, matches: [routes.employability] },
  { label: 'Entreprises', href: routes.enterprises, matches: [routes.enterprises] },
];

const sharedSections: NavItem[] = [
  { label: 'Accueil', href: routes.home, matches: [routes.home] },
  { label: 'Offres', href: routes.offers, matches: [routes.offers] },
  { label: 'Débouchés', href: routes.orientation, matches: [routes.orientation] },
  { label: 'Formations', href: routes.formations, matches: [routes.formations] },
  { label: 'Événements', href: routes.employability, matches: [routes.employability] },
];

export const candidateNav: NavItem[] = [
  { label: 'Mon espace', href: routes.candidate.dashboard, matches: ['/candidat'] },
  ...sharedSections,
];

export const companyNav: NavItem[] = [
  { label: 'Mon espace', href: routes.company.dashboard, matches: ['/entreprise'] },
  ...sharedSections,
];

export type AdminCountKey = 'companies' | 'listings' | 'community';
export type AdminCounts = Partial<Record<AdminCountKey, number>>;

export interface AdminNavItem {
  label: string;
  href: string;
  countKey?: AdminCountKey;
  exact?: boolean;
}

export const adminNav: AdminNavItem[] = [
  { label: 'Tableau de bord', href: routes.admin.dashboard, exact: true },
  { label: 'Entreprises', href: routes.admin.companies, countKey: 'companies' },
  { label: 'Utilisateurs', href: routes.admin.users },
  { label: 'Modérateurs', href: routes.admin.moderators },
  { label: 'Offres et activités', href: routes.admin.listings, countKey: 'listings' },
  { label: 'Formations', href: routes.admin.formations },
  { label: 'Communauté', href: routes.admin.community, countKey: 'community' },
  { label: 'Paramètres', href: routes.admin.settings },
];

export function isActivePath(pathname: string, prefix: string, exact = false): boolean {
  if (exact) return pathname === prefix;
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}
