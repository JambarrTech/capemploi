import test from 'node:test';
import assert from 'node:assert/strict';
import {
  certificateStatusSchema,
  cvDiagnosticAiResultSchema,
  cvDiagnosticRequestSchema,
  evaluationSubmitSchema,
  loginSchema,
  offerSchema,
<<<<<<< HEAD
  profileSchema,
=======
  pathwaySchema,
  profileSchema,
  questionSchema,
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
  signupSchema,
} from './schemas';

test('loginSchema normalise email et accepte un mot de passe', () => {
  const parsed = loginSchema.parse({ email: '  TEST@CapEmploi.sn  ', password: 'secret123' });
  assert.equal(parsed.email, 'test@capemploi.sn');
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

test('signupSchema accepte les informations étudiant facultatives', () => {
  const result = signupSchema.safeParse({
    role: 'CANDIDATE',
    name: 'Awa Diop',
    email: 'awa@example.com',
    password: 'Motdepasse123!',
    schoolName: 'Université Cheikh Anta Diop',
    studyLevel: 'Licence 2',
    studyField: 'Informatique',
    graduationYear: '2027',
  });
  assert.equal(result.success, true);
  if (result.success && result.data.role === 'CANDIDATE') {
    assert.equal(result.data.graduationYear, 2027);
  }
});

test('profileSchema accepte la suppression des champs étudiant facultatifs', () => {
  const result = profileSchema.safeParse({
    name: 'Awa Diop',
    skills: '',
    schoolName: null,
    studyLevel: null,
    studyField: null,
    graduationYear: null,
  });
  assert.equal(result.success, true);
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

test('profileSchema refuse une URL non http(s)', () => {
  const javascript = profileSchema.safeParse({
    name: 'Awa Diop',
    cvUrl: 'javascript:alert(1)',
  });
  assert.equal(javascript.success, false);

  const https = profileSchema.safeParse({
    name: 'Awa Diop',
    cvUrl: 'https://example.com/cv.pdf',
  });
  assert.equal(https.success, true);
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

test('pathwaySchema applique le score de passage par défaut et valide les compétences', () => {
  const defaults = pathwaySchema.parse({
    title: 'Parcours test',
    description: 'Une description suffisamment longue pour être valide.',
  });
  assert.equal(defaults.passingScore, 80);
  assert.deepEqual(defaults.skills, []);
  assert.equal(defaults.level, 'BEGINNER');

  const custom = pathwaySchema.parse({
    title: 'Parcours test',
    description: 'Une description suffisamment longue pour être valide.',
    passingScore: 70,
    skills: ['Communication', 'Travail en équipe'],
  });
  assert.equal(custom.passingScore, 70);
  assert.deepEqual(custom.skills, ['Communication', 'Travail en équipe']);

  assert.equal(
    pathwaySchema.safeParse({
      title: 'Parcours test',
      description: 'Une description suffisamment longue pour être valide.',
      passingScore: 120,
    }).success,
    false,
  );
});

test('questionSchema impose quatre options et une bonne réponse valide', () => {
  const valid = questionSchema.safeParse({
    statement: 'Question de test ?',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 3,
    explanation: 'Parce que D est la bonne réponse.',
  });
  assert.equal(valid.success, true);
  if (valid.success) assert.equal(valid.data.correctIndex, 3);

  assert.equal(
    questionSchema.safeParse({
      statement: 'Question de test ?',
      options: ['A', 'B', 'C'],
      correctIndex: 0,
      explanation: 'Explication suffisante.',
    }).success,
    false,
  );
  assert.equal(
    questionSchema.safeParse({
      statement: 'Question de test ?',
      options: ['A', 'B', 'C', 'D'],
      correctIndex: 4,
      explanation: 'Explication suffisante.',
    }).success,
    false,
  );
});

test('evaluationSubmitSchema valide les réponses et certificateStatusSchema les statuts', () => {
  assert.equal(
    evaluationSubmitSchema.safeParse({
      answers: [{ questionId: 'q1', selectedIndex: 2 }],
    }).success,
    true,
  );
  assert.equal(
    evaluationSubmitSchema.safeParse({
      answers: [{ questionId: 'q1', selectedIndex: 4 }],
    }).success,
    false,
  );
  assert.equal(evaluationSubmitSchema.safeParse({ answers: [] }).success, false);

  assert.equal(certificateStatusSchema.safeParse({ status: 'VALID' }).success, true);
  assert.equal(certificateStatusSchema.safeParse({ status: 'REVOKED' }).success, true);
  assert.equal(certificateStatusSchema.safeParse({ status: 'PENDING' }).success, false);
});
