import type { Metadata } from 'next';
import { Montserrat, Poppins } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-montserrat',
});

const poppins = Poppins({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: { default: 'CAP EMPLOI', template: '%s · CAP EMPLOI' },
  description: 'Emploi, stages et employabilité pour les candidats et les entreprises du Sénégal.',
};

// Certaines routes (administration, espaces connectés) dépendent de
// PostgreSQL et de cookies. Le rendu à la demande empêche Next.js de les
// pré-rendre pendant la construction Docker, où la base n'est pas disponible.
// Les données publiques coûteuses gardent leur cache dédié.
export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
