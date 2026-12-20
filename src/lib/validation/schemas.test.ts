import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cvDiagnosticAiResultSchema,
  cvDiagnosticRequestSchema,
  loginSchema,
  offerSchema,
  signupSchema,
} from './schemas';

test('loginSchema normalise email et accepte un mot de passe', () => {
  const parsed = loginSchema.parse({ email: '  TEST@JobsInc.sn  ', password: 'secret123' });
  assert.equal(parsed.email, 'test@jobsinc.sn');
  assert.equal(parsed.adminOnly, false);
});

test('signupSchema refuse un mot de passe court', () => {
  const result = signupSchema.safeParse({
    role: 'CANDIDATE',
    name: 'Awa Diop',
    email: 'awa@example.com',
    password: 'court',
  });
  assert.equal(result.success, false);
});

test('offerSchema rejette un type invalide', () => {
  const result = offerSchema.safeParse({
    title: 'Dev',
    type: 'CDI',
    city: 'Dakar',
    description: 'Une description suffisamment longue.',
  });
  assert.equal(result.success, false);
});

test('cvDiagnosticRequestSchema exige un texte de CV suffisant', () => {
  const short = cvDiagnosticRequestSchema.safeParse({ targetJob: 'Dev web', cvText: 'Trop court' });
  assert.equal(short.success, false);

  const valid = cvDiagnosticRequestSchema.safeParse({
    targetJob: 'Développeuse web junior',
    cvText: 'Formation développeuse web. Projets React et Node.js. '.repeat(8),
  });
  assert.equal(valid.success, true);
});

test('cvDiagnosticAiResultSchema valide la réponse du modèle', () => {
  const criterion = { score: 70, comment: 'Commentaire.' };
  const result = cvDiagnosticAiResultSchema.safeParse({
    globalScore: 72,
    criteria: {
      structure: criterion,
      clarity: criterion,
      relevance: criterion,
      keywords: criterion,
      writing: criterion,
      potential: criterion,
    },
    strengths: ['Projets concrets'],
    improvements: ['Ajouter des résultats chiffrés'],
    advice: ['Détailler les réalisations'],
    recommendedPathways: [{ pathwayId: 'p1', reason: 'Renforce les bases.' }],
  });
  assert.equal(result.success, true);

  const invalid = cvDiagnosticAiResultSchema.safeParse({
    globalScore: 150,
    criteria: {
      structure: criterion,
      clarity: criterion,
      relevance: criterion,
      keywords: criterion,
      writing: criterion,
      potential: criterion,
    },
    strengths: ['Projets concrets'],
    improvements: ['Ajouter des résultats chiffrés'],
    advice: ['Détailler les réalisations'],
  });
  assert.equal(invalid.success, false);
});
