import { ZodError, type ZodType } from 'zod';

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/** Réponse JSON sans cache (données de session, mutations, etc.). */
export function json(data: unknown, init: ResponseInit = {}): Response {
  return Response.json(data, {
    ...init,
    headers: {
      'Cache-Control': 'no-store',
      ...(init.headers ?? {}),
    },
  });
}

/** Vérifie que la mutation vient bien du même site (protection CSRF). */
export function assertSameOrigin(request: Request): void {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') {
    throw new ApiError(403, "Origine de la requête non autorisée.");
  }

  const origin = request.headers.get('origin');
  if (!origin) {
    throw new ApiError(403, 'En-tête Origin manquant.');
  }

  let requestOrigin: string;
  const configuredOrigins = [
    process.env.NEXT_PUBLIC_APP_URL,
    ...(process.env.CSRF_ALLOWED_ORIGINS?.split(',') ?? []),
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));

  let allowedOrigins: Set<string>;
  try {
    requestOrigin = new URL(request.url).origin;
    allowedOrigins = new Set(
      configuredOrigins.length > 0
        ? configuredOrigins.map((configuredOrigin) => new URL(configuredOrigin).origin)
        : [requestOrigin],
    );
  } catch {
    throw new ApiError(403, 'Origine de la requête invalide.');
  }

  // En production, configurez uniquement l'URL publique canonique. Docker
  // local autorise explicitement localhost et 127.0.0.1 pour ne pas casser
  // les navigateurs ouverts avec l'une ou l'autre adresse.
  if (!allowedOrigins.has(origin)) {
    throw new ApiError(403, "Origine de la requête non autorisée.");
  }
}

export function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  return forwardedProto === 'https' || new URL(request.url).protocol === 'https:';
}

export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    throw new ApiError(400, 'Corps de requête JSON invalide.');
  }

  return schema.parse(payload);
}

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function clientIp(request: Request): string {
  // Les en-têtes X-Forwarded-* sont contrôlables par le client tant qu'un
  // reverse proxy ne les nettoie pas. Ils sont donc opt-in uniquement.
  if (process.env.TRUST_PROXY_HEADERS !== 'true') return 'direct';

  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  return request.headers.get('x-real-ip') ?? 'inconnue';
}

async function rateLimitUpstash(key: string, limit: number, windowMs: number): Promise<boolean | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const redisKey = 'rl:' + key;
  const res = await fetch(url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      ['INCR', redisKey],
      ['EXPIRE', redisKey, windowSeconds, 'NX'],
    ]),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as Array<{ result?: unknown }>;
  const count = Number(data?.[0]?.result);
  if (!Number.isFinite(count)) return null;
  return count <= limit;
}

function rateLimitMemory(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    pruneBuckets(now);
    return true;
  }

  bucket.count += 1;
  pruneBuckets(now);
  return bucket.count <= limit;
}

/**
 * Limiteur de débit.
 * - Utilise Upstash Redis REST si UPSTASH_REDIS_REST_URL/TOKEN sont définis (multi-instance).
 * - Sinon fallback mémoire (instance Node unique).
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  message = 'Trop de tentatives. Réessayez dans quelques minutes.',
): Promise<void> {
  const requireSharedStore = process.env.RATE_LIMIT_REQUIRED === 'true';
  let allowed: boolean;
  try {
    const shared = await rateLimitUpstash(key, limit, windowMs);
    if (shared === null && requireSharedStore) {
      throw new ApiError(503, 'La protection anti-abus est momentanément indisponible.');
    }
    allowed = shared ?? rateLimitMemory(key, limit, windowMs);
  } catch {
    if (requireSharedStore) {
      throw new ApiError(503, 'La protection anti-abus est momentanément indisponible.');
    }
    // En développement, le fallback mémoire garde les parcours locaux utilisables.
    allowed = rateLimitMemory(key, limit, windowMs);
  }

  if (!allowed) {
    throw new ApiError(429, message, {
      retryAfterMs: windowMs,
    });
  }
}

function pruneBuckets(now: number): void {
  if (buckets.size <= 10_000) return;
  for (const [bucketKey, value] of buckets) {
    if (value.resetAt <= now) buckets.delete(bucketKey);
  }
}

/** Visible pour les tests : remet le limiteur mémoire à zéro. */
export function resetRateLimit(): void {
  buckets.clear();
}

function prismaCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
}

/** Enveloppe commune des Route Handlers : CSRF, erreurs Zod/Prisma, logs. */
export async function runApi(
  request: Request,
  handler: () => Promise<Response>,
): Promise<Response> {
  try {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      assertSameOrigin(request);
    }
    return await handler();
  } catch (error) {
    if (error instanceof ApiError) {
      const headers: Record<string, string> = {};
      const retry = (error.details as { retryAfterMs?: unknown } | undefined)?.retryAfterMs;
      if (error.status === 429 && typeof retry === 'number' && Number.isFinite(retry)) {
        headers['Retry-After'] = String(Math.max(1, Math.ceil(retry / 1000)));
      }
      return json({ error: error.message, details: error.details }, { status: error.status, headers });
    }

    if (error instanceof ZodError) {
      return json(
        {
          error: 'Les données envoyées sont invalides.',
          issues: error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 422 },
      );
    }

    const code = prismaCode(error);
    if (code === 'P2002') {
      return json(
        { error: 'Cette valeur est déjà utilisée par un autre compte.' },
        { status: 409 },
      );
    }
    if (code === 'P2025') {
      return json({ error: 'Élément introuvable.' }, { status: 404 });
    }

    console.error('[api]', error);
    return json({ error: 'Erreur interne du serveur.' }, { status: 500 });
  }
}
