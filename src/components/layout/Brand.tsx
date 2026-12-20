import Link from 'next/link';
import { routes } from '@/lib/routes';

/** Logo CAP EMPLOI (wordmark), lien vers l'accueil. */
export function Brand() {
  return (
    <Link href={routes.home} className="brand" aria-label="CAP EMPLOI - Accueil">
      <span className="brand__cap">CAP</span>
      <span className="brand__emploi">EMPLOI</span>
    </Link>
  );
}
