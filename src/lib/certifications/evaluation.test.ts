import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CERTIFICATE_CODE_LENGTH,
  DEFAULT_PASSING_SCORE,
  MAX_DAILY_ATTEMPTS,
  answerSetIssue,
  certificateSkillsFor,
  evaluatePathwayCompletion,
  generateCertificateCode,
  gradeEvaluation,
  msUntilNextUtcDay,
  startOfUtcDay,
  type GradableQuestion,
} from './evaluation';

const steps = [
  { id: 's1', type: 'LESSON' },
  { id: 's2', type: 'PROJECT' },
  { id: 's3', type: 'WORKSHOP' },
];

test('evaluatePathwayCompletion exige toutes les étapes et les projets validés', () => {
  const complete = evaluatePathwayCompletion(steps, [
    { stepId: 's1', completedAt: new Date(), reviewStatus: null },
    { stepId: 's2', completedAt: new Date(), reviewStatus: 'VALIDATED' },
    { stepId: 's3', completedAt: new Date(), reviewStatus: null },
  ]);
  assert.equal(complete.completed, true);
  assert.equal(complete.validatedSteps, 3);
  assert.deepEqual(complete.blockers, []);

  const pendingProject = evaluatePathwayCompletion(steps, [
    { stepId: 's1', completedAt: new Date(), reviewStatus: null },
    { stepId: 's2', completedAt: new Date(), reviewStatus: 'PENDING' },
    { stepId: 's3', completedAt: new Date(), reviewStatus: null },
  ]);
  assert.equal(pendingProject.completed, false);
  assert.equal(pendingProject.validatedSteps, 2);
  assert.ok(pendingProject.blockers.some((message) => message.includes('attente de relecture')));

  const missingStep = evaluatePathwayCompletion(steps, [
    { stepId: 's1', completedAt: new Date(), reviewStatus: null },
  ]);
  assert.equal(missingStep.completed, false);
  assert.ok(missingStep.blockers.some((message) => message.includes('terminées')));

  const noSteps = evaluatePathwayCompletion([], []);
  assert.equal(noSteps.completed, false);
});

test('answerSetIssue détecte les réponses manquantes, en double ou étrangères', () => {
  assert.equal(
    answerSetIssue(
      ['q1', 'q2'],
      [
        { questionId: 'q1', selectedIndex: 0 },
        { questionId: 'q2', selectedIndex: 1 },
      ],
    ),
    null,
  );
  assert.match(
    answerSetIssue(['q1', 'q2'], [{ questionId: 'q1', selectedIndex: 0 }]) ?? '',
    /toutes les questions/,
  );
  assert.match(
    answerSetIssue(
      ['q1', 'q2'],
      [
        { questionId: 'q1', selectedIndex: 0 },
        { questionId: 'q1', selectedIndex: 1 },
      ],
    ) ?? '',
    /plusieurs réponses/,
  );
  assert.match(
    answerSetIssue(['q1'], [{ questionId: 'q3', selectedIndex: 0 }]) ?? '',
    /ne correspond pas/,
  );
});

test('gradeEvaluation calcule le score, le seuil et les corrections', () => {
  const questions: GradableQuestion[] = [
    { id: 'q1', statement: 'Q1', options: ['a', 'b'], correctIndex: 0, explanation: 'E1' },
    { id: 'q2', statement: 'Q2', options: ['a', 'b'], correctIndex: 1, explanation: 'E2' },
    { id: 'q3', statement: 'Q3', options: ['a', 'b'], correctIndex: 0, explanation: 'E3' },
    { id: 'q4', statement: 'Q4', options: ['a', 'b'], correctIndex: 1, explanation: 'E4' },
    { id: 'q5', statement: 'Q5', options: ['a', 'b'], correctIndex: 0, explanation: 'E5' },
  ];
  const answers = [
    { questionId: 'q1', selectedIndex: 0 },
    { questionId: 'q2', selectedIndex: 1 },
    { questionId: 'q3', selectedIndex: 0 },
    { questionId: 'q4', selectedIndex: 0 },
    { questionId: 'q5', selectedIndex: 0 },
  ];

  const atThreshold = gradeEvaluation(questions, answers, DEFAULT_PASSING_SCORE);
  assert.equal(atThreshold.correctCount, 4);
  assert.equal(atThreshold.total, 5);
  assert.equal(atThreshold.score, 80);
  assert.equal(atThreshold.passed, true);
  assert.equal(atThreshold.corrections.find((item) => item.questionId === 'q4')?.isCorrect, false);
  assert.equal(atThreshold.corrections.find((item) => item.questionId === 'q4')?.correctIndex, 1);
  assert.equal(atThreshold.corrections.find((item) => item.questionId === 'q4')?.explanation, 'E4');

  const aboveThreshold = gradeEvaluation(questions, answers, 81);
  assert.equal(aboveThreshold.passed, false);

  const empty = gradeEvaluation([], [], 80);
  assert.equal(empty.score, 0);
  assert.equal(empty.passed, false);
});

test('generateCertificateCode produit un code non devinable et unique', () => {
  const codes = new Set(Array.from({ length: 200 }, () => generateCertificateCode()));
  assert.equal(codes.size, 200);
  for (const code of codes) {
    assert.equal(code.length, CERTIFICATE_CODE_LENGTH);
    assert.match(code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/);
  }
  assert.equal(generateCertificateCode(4).length, 8);
});

test('certificateSkillsFor privilégie les compétences configurées puis les étapes', () => {
  assert.deepEqual(
    certificateSkillsFor({
      skills: ['  Communication ', '', 'Travail en équipe'],
      steps: [{ title: 'Étape 1' }],
    }),
    ['Communication', 'Travail en équipe'],
  );
  assert.deepEqual(
    certificateSkillsFor({
      skills: [],
      steps: Array.from({ length: 10 }, (_, index) => ({ title: `Étape ${index + 1}` })),
    }),
    Array.from({ length: 8 }, (_, index) => `Étape ${index + 1}`),
  );
});

test('le jour d’évaluation est calculé en UTC', () => {
  const instant = new Date('2026-12-20T23:30:15.123Z');
  assert.equal(startOfUtcDay(instant).toISOString(), '2026-12-20T00:00:00.000Z');
  assert.equal(msUntilNextUtcDay(instant), 29 * 60 * 1000 + 44_877);
  assert.equal(MAX_DAILY_ATTEMPTS, 3);
});
