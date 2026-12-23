import Link from 'next/link';
import { redirect } from 'next/navigation';
import { routes } from '@/lib/routes';
import { getSession } from '@/lib/auth/session';
import { homeForUser } from '@/lib/auth/types';
import { LoginForm } from './LoginForm';
import { PageContainer } from '@/components/ui';

export async function LoginPage() {
  const user = await getSession();
  if (user) redirect(user.role === 'ADMIN' ? '/' : homeForUser(user));

  return (
    <>
    <PageContainer
      as="section"
      style={{ paddingTop: 'clamp(32px, 6vw, 56px)', display: 'flex', justifyContent: 'center' }}
    >
        <div style={{ width: '100%', maxWidth: 440 }}>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800 }}>Se connecter</h1>
          <p className="text-muted" style={{ marginTop: 8 }}>
            Selon votre profil, vous arrivez dans votre espace étudiant / élève ou entreprise. Les
            administrateurs ont leur propre application.
          </p>
          <div
            style={{
              marginTop: 24,
              border: '1px solid var(--color-border)',
              borderRadius: 12,
              padding: 'clamp(20px, 5vw, 32px)',
              boxSizing: 'border-box',
            }}
          >
            <LoginForm />
          </div>
          <p className="text-muted" style={{ marginTop: 20 }}>
            Pas encore de compte ?{' '}
            <Link
              href={routes.signup}
              style={{
                color: 'var(--color-primary-dark)',
                fontWeight: 600,
                textDecoration: 'underline',
              }}
            >
              Créer un compte
            </Link>
          </p>
<<<<<<< HEAD
=======

          {process.env.NODE_ENV === 'development' && (
            <div
              style={{
                marginTop: 24,
                padding: 16,
                border: '1px dashed var(--color-border)',
                borderRadius: 10,
                fontSize: 13,
                lineHeight: 1.7,
              }}
            >
              <strong>Comptes de démonstration</strong>
              <br />
              Candidat : candidat@capemploi.sn / Candidat123!
              <br />
              Entreprise : contact@terangadigital.sn / Entreprise123!
              <br />
              Admin : admin@capemploi.sn / Admin123!
            </div>
          )}
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
        </div>
      </PageContainer>
    </>
  );
}
