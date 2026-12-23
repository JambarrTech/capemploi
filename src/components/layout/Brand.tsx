import Image from 'next/image';
import Link from 'next/link';
import { routes } from '@/lib/routes';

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
    </Link>
  );
}
