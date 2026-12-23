import type { Metadata } from 'next';
import { HomePage } from '@/features/home/HomePage';

export const metadata: Metadata = { title: 'Accueil' };

// Les compteurs et offres sont lus dans PostgreSQL. Le cache applicatif est
// conservé dans `getHomeData`, mais cette page ne doit jamais interroger la
// base pendant le pré-rendu Docker.
export const dynamic = 'force-dynamic';

export default async function Page() {
  return <HomePage />;
}
