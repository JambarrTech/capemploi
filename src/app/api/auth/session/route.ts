import { getSession } from '@/lib/auth/session';
import { json } from '@/lib/api/http';

/** Session minimale pour l'en-tête public, chargée après le premier rendu. */
export async function GET() {
  return json({ user: await getSession() });
}
