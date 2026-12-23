import Link from 'next/link';
import { routes } from '@/lib/routes';

<<<<<<< HEAD
/** Logo CAP EMPLOI issu de la charte fournie, lien vers l'accueil. */
export function Brand() {
  return (
    <Link href={routes.home} className="brand">
      <Image
        src="/cap-emploi-logo-light.png"
        alt="CAP EMPLOI"
        width={196}
        height={124}
        className="brand__logo"
        priority
      />
=======
/** Logo CAP EMPLOI (wordmark), lien vers l'accueil. */
export function Brand() {
  return (
    <Link href={routes.home} className="brand" aria-label="CAP EMPLOI - Accueil">
      <span className="brand__cap">CAP</span>
      <span className="brand__emploi">EMPLOI</span>
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
    </Link>
  );
}
