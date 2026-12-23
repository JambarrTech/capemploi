import { json } from '@/lib/api/http';
import { db } from '@/lib/db';

/**
 * Point de disponibilité sans donnée sensible, utilisé par Docker et Render.
 * Une instance n'est déclarée prête que si PostgreSQL répond également.
 */
export async function GET() {
  try {
    await db().$queryRaw`SELECT 1`;
  } catch (error) {
    console.error('[health] database check failed', error);
    return json({ status: 'unavailable' }, { status: 503 });
  }

  return json({ status: 'ok' });
}
