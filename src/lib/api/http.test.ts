import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, assertSameOrigin, clientIp, rateLimit, resetRateLimit } from './http';

test('assertSameOrigin accepte une requête same-origin', () => {
  const request = new Request('https://jobsinc.sn/api/offers', {
    method: 'POST',
    headers: { origin: 'https://jobsinc.sn', host: 'jobsinc.sn' },
  });
  assert.doesNotThrow(() => assertSameOrigin(request));
});

test('assertSameOrigin refuse une origine étrangère', () => {
  const request = new Request('https://jobsinc.sn/api/offers', {
    method: 'POST',
    headers: { origin: 'https://evil.example', host: 'jobsinc.sn' },
  });
  assert.throws(
    () => assertSameOrigin(request),
    (error: unknown) => {
      return error instanceof ApiError && error.status === 403;
    },
  );
});

test('assertSameOrigin accepte les deux origines locales explicitement autorisées', () => {
  const previous = process.env.CSRF_ALLOWED_ORIGINS;
  process.env.CSRF_ALLOWED_ORIGINS = 'http://localhost:3000,http://127.0.0.1:3000';
  const request = new Request('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { origin: 'http://127.0.0.1:3000' },
  });

  assert.doesNotThrow(() => assertSameOrigin(request));
  if (previous === undefined) delete process.env.CSRF_ALLOWED_ORIGINS;
  else process.env.CSRF_ALLOWED_ORIGINS = previous;
});

test('assertSameOrigin refuse une mutation sans origine', () => {
  const request = new Request('https://jobsinc.sn/api/offers', { method: 'POST' });
  assert.throws(
    () => assertSameOrigin(request),
    (error: unknown) => error instanceof ApiError && error.status === 403,
  );
});

test('clientIp ignore les en-têtes proxy par défaut', () => {
  const request = new Request('https://jobsinc.sn/api', {
    headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' },
  });
  assert.equal(clientIp(request), 'direct');
});

test('clientIp utilise x-forwarded-for derrière un proxy de confiance', () => {
  process.env.TRUST_PROXY_HEADERS = 'true';
  const request = new Request('https://jobsinc.sn/api', {
    headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' },
  });
  assert.equal(clientIp(request), '1.2.3.4');
  delete process.env.TRUST_PROXY_HEADERS;
});

test('rateLimit bloque après la limite', async () => {
  resetRateLimit();
  const key = 'test:login:ip';
  await rateLimit(key, 2, 60_000);
  await rateLimit(key, 2, 60_000);
  await assert.rejects(
    () => rateLimit(key, 2, 60_000),
    (error: unknown) => {
      return error instanceof ApiError && error.status === 429;
    },
  );
  resetRateLimit();
});
