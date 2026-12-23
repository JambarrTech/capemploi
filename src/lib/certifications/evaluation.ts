import { randomBytes } from 'node:crypto';

export const DEFAULT_PASSING_SCORE = 80;
export const MAX_DAILY_ATTEMPTS = 3;
export const CERTIFICATE_CODE_LENGTH = 12;

export type EvaluationStep = {
  id: string;
  type: string;
};

export type EvaluationStepProgress = {
  stepId: string;
  completedAt: Date | string | null;
  reviewStatus: string | null;
};

export type CompletionState = {
  completed: boolean;
  totalSteps: number;
  validatedSteps: number;
  blockers: string[];
};

/**
 * L'évaluation n'est ouverte que si toutes les étapes sont terminées et,
 * pour les projets, explicitement validées par l'entreprise.
 */
export function evaluatePathwayCompletion(
  steps: readonly EvaluationStep[],
  progress: readonly EvaluationStepProgress[],
): CompletionState {
  const totalSteps = steps.length;
  if (totalSteps === 0) {
    return {
      completed: false,
      totalSteps,
      validatedSteps: 0,
      blockers: ['Ce parcours ne contient aucune étape.'],
    };
  }

  const progressByStep = new Map(progress.map((item) => [item.stepId, item]));
  let validatedSteps = 0;
  const blockers: string[] = [];

  for (const step of steps) {
    const state = progressByStep.get(step.id);
    const isDone = Boolean(state?.completedAt);
    const isProjectValidated = step.type !== 'PROJECT' || state?.reviewStatus === 'VALIDATED';

    if (isDone && isProjectValidated) {
      validatedSteps += 1;
    } else if (step.type === 'PROJECT' && state?.reviewStatus === 'PENDING') {
      blockers.push('Un projet est encore en attente de relecture.');
    } else if (step.type === 'PROJECT' && state?.reviewStatus === 'TO_REVISE') {
      blockers.push('Un projet doit être repris et renvoyé.');
    } else {
      blockers.push('Toutes les étapes du parcours doivent être terminées.');
    }
  }

  return {
    completed: validatedSteps === totalSteps,
    totalSteps,
    validatedSteps,
    blockers: [...new Set(blockers)],
  };
}

export type GradableQuestion = {
  id: string;
  statement: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type SubmittedAnswer = {
  questionId: string;
  selectedIndex: number;
};

export type EvaluationCorrection = {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
};

export type GradingResult = {
  score: number;
  passed: boolean;
  passingScore: number;
  correctCount: number;
  total: number;
  corrections: EvaluationCorrection[];
};

export function answerSetIssue(
  questionIds: readonly string[],
  answers: readonly SubmittedAnswer[],
): string | null {
  const expected = new Set(questionIds);
  const seen = new Set<string>();

  for (const answer of answers) {
    if (!expected.has(answer.questionId)) {
      return 'Une réponse ne correspond pas à une question de ce parcours.';
    }
    if (seen.has(answer.questionId)) {
      return 'Une question a reçu plusieurs réponses.';
    }
    seen.add(answer.questionId);
  }

  if (seen.size !== expected.size) {
    return 'Répondez à toutes les questions avant de valider.';
  }

  return null;
}

export function gradeEvaluation(
  questions: readonly GradableQuestion[],
  answers: readonly SubmittedAnswer[],
  passingScore: number,
): GradingResult {
  const answersByQuestion = new Map(answers.map((answer) => [answer.questionId, answer.selectedIndex]));
  let correctCount = 0;

  const corrections = questions.map((question) => {
    const selectedIndex = answersByQuestion.get(question.id) ?? null;
    const isCorrect = selectedIndex === question.correctIndex;
    if (isCorrect) correctCount += 1;

    return {
      questionId: question.id,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    };
  });

  const total = questions.length;
  const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const threshold = Math.min(100, Math.max(0, Math.trunc(passingScore)));

  return {
    score,
    passed: total > 0 && score >= threshold,
    passingScore: threshold,
    correctCount,
    total,
    corrections,
  };
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Code de certificat non devinable (60 bits d'entropie pour 12 caractères). */
export function generateCertificateCode(length = CERTIFICATE_CODE_LENGTH): string {
  const size = Math.max(8, Math.trunc(length));
  const bytes = randomBytes(size);
  return Array.from(bytes, (value) => CODE_ALPHABET[value % CODE_ALPHABET.length]).join('');
}

export function certificateSkillsFor(pathway: {
  skills: readonly string[];
  steps: readonly { title: string }[];
}): string[] {
  const configured = pathway.skills.map((skill) => skill.trim()).filter(Boolean);
  if (configured.length > 0) return configured;

  return pathway.steps
    .map((step) => step.title.trim())
    .filter(Boolean)
    .slice(0, 8);
}

export function startOfUtcDay(date = new Date()): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function msUntilNextUtcDay(date = new Date()): number {
  const tomorrow = new Date(startOfUtcDay(date).getTime() + 24 * 60 * 60 * 1000);
  return Math.max(60_000, tomorrow.getTime() - date.getTime());
}
