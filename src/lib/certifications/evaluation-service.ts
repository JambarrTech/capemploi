import 'server-only';
import { db } from '@/lib/db';
import { ApiError } from '@/lib/api/http';
import {
  MAX_DAILY_ATTEMPTS,
  answerSetIssue,
  certificateSkillsFor,
  evaluatePathwayCompletion,
  generateCertificateCode,
  gradeEvaluation,
  msUntilNextUtcDay,
  startOfUtcDay,
  type CompletionState,
  type EvaluationCorrection,
  type SubmittedAnswer,
} from './evaluation';

export type CertificateSummary = {
  id: string;
  code: string;
  score: number;
  skills: string[];
  issuedAt: Date;
  status: 'VALID' | 'REVOKED';
};

export type SafeQuestion = {
  id: string;
  statement: string;
  options: string[];
};

export type EvaluationContext = {
  pathway: {
    id: string;
    title: string;
    status: string;
    passingScore: number;
    companyName: string | null;
  };
  totalQuestions: number;
  attemptedToday: number;
  attemptsRemaining: number;
  enrolled: boolean;
  completion: CompletionState;
  validCertificate: CertificateSummary | null;
  revokedCertificate: boolean;
  latestCertificate: CertificateSummary | null;
  canTake: boolean;
  blockers: string[];
  questions: SafeQuestion[];
};

export type EvaluationSubmissionResult = {
  attempt: {
    id: string;
    score: number;
    passed: boolean;
    createdAt: Date;
  };
  result: {
    score: number;
    passed: boolean;
    passingScore: number;
    correctCount: number;
    total: number;
    corrections: EvaluationCorrection[];
  };
  certificate: CertificateSummary | null;
  attemptsRemaining: number;
};

const certificateSelect = {
  id: true,
  code: true,
  score: true,
  skills: true,
  issuedAt: true,
  status: true,
} as const;

const questionOrderBy = [{ createdAt: 'asc' as const }, { id: 'asc' as const }];

export async function getEvaluationContext(
  pathwayId: string,
  userId: string,
): Promise<EvaluationContext> {
  const pathway = await db().pathway.findUnique({
    where: { id: pathwayId },
    select: {
      id: true,
      title: true,
      status: true,
      passingScore: true,
      skills: true,
      company: { select: { name: true } },
      steps: {
        select: { id: true, type: true, title: true, position: true },
        orderBy: { position: 'asc' },
      },
      questions: {
        select: { id: true, statement: true, options: true },
        orderBy: questionOrderBy,
      },
    },
  });

  if (!pathway || pathway.status !== 'PUBLISHED') {
    throw new ApiError(404, 'Ce parcours n’est pas disponible.');
  }

  const [enrollment, certificates, attemptedToday] = await Promise.all([
    db().pathwayEnrollment.findUnique({
      where: { pathwayId_userId: { pathwayId, userId } },
      select: {
        id: true,
        status: true,
        progress: {
          select: { stepId: true, completedAt: true, reviewStatus: true },
        },
      },
    }),
    db().certificate.findMany({
      where: { userId, pathwayId },
      orderBy: { issuedAt: 'desc' },
      select: certificateSelect,
    }),
    db().evaluationAttempt.count({
      where: {
        userId,
        pathwayId,
        createdAt: { gte: startOfUtcDay() },
      },
    }),
  ]);

  const completion = evaluatePathwayCompletion(
    pathway.steps,
    enrollment?.progress ?? [],
  );
  const validCertificate =
    certificates.find((certificate) => certificate.status === 'VALID') ?? null;
  const revokedCertificate = certificates.some(
    (certificate) => certificate.status === 'REVOKED',
  );
  const attemptsRemaining = Math.max(0, MAX_DAILY_ATTEMPTS - attemptedToday);
  const enrolled = Boolean(enrollment);
  const totalQuestions = pathway.questions.length;

  const blockers: string[] = [];
  if (!enrolled) {
    blockers.push('Vous devez être inscrit à ce parcours pour passer l’évaluation.');
  } else if (!completion.completed) {
    blockers.push(...completion.blockers);
  }
  if (totalQuestions === 0) {
    blockers.push('Aucune question n’est encore disponible pour ce parcours.');
  }
  if (validCertificate) {
    blockers.push('Vous avez déjà obtenu un certificat pour ce parcours.');
  } else if (revokedCertificate) {
    blockers.push(
      'Votre certificat pour ce parcours a été révoqué. Contactez l’administration.',
    );
  }
  if (attemptsRemaining <= 0) {
    blockers.push(
      `Vous avez atteint la limite de ${MAX_DAILY_ATTEMPTS} tentatives par jour pour ce parcours.`,
    );
  }

  const canTake =
    enrolled &&
    completion.completed &&
    totalQuestions > 0 &&
    attemptsRemaining > 0 &&
    !validCertificate &&
    !revokedCertificate;

  return {
    pathway: {
      id: pathway.id,
      title: pathway.title,
      status: pathway.status,
      passingScore: pathway.passingScore,
      companyName: pathway.company?.name ?? null,
    },
    totalQuestions,
    attemptedToday,
    attemptsRemaining,
    enrolled,
    completion,
    validCertificate,
    revokedCertificate,
    latestCertificate: certificates[0] ?? null,
    canTake,
    blockers: [...new Set(blockers)],
    questions: canTake ? pathway.questions : [],
  };
}

export async function submitEvaluation(
  pathwayId: string,
  userId: string,
  answers: SubmittedAnswer[],
): Promise<EvaluationSubmissionResult> {
  const context = await getEvaluationContext(pathwayId, userId);

  if (!context.canTake) {
    if (context.validCertificate) {
      throw new ApiError(409, 'Vous avez déjà obtenu un certificat pour ce parcours.');
    }
    if (context.revokedCertificate) {
      throw new ApiError(
        403,
        'Votre certificat pour ce parcours a été révoqué. Contactez l’administration.',
      );
    }
    if (context.enrolled && context.completion.completed && context.totalQuestions > 0) {
      if (context.attemptsRemaining <= 0) {
        throw new ApiError(
          429,
          `Vous avez atteint la limite de ${MAX_DAILY_ATTEMPTS} tentatives par jour pour ce parcours.`,
          { retryAfterMs: msUntilNextUtcDay() },
        );
      }
      throw new ApiError(403, 'L’évaluation n’est pas disponible pour le moment.');
    }
    if (!context.enrolled) {
      throw new ApiError(403, 'Vous devez être inscrit à ce parcours pour passer l’évaluation.');
    }
    if (!context.completion.completed) {
      throw new ApiError(
        403,
        context.completion.blockers[0] ??
          'Toutes les étapes du parcours doivent être terminées et validées.',
      );
    }
    throw new ApiError(400, 'Aucune question n’est encore disponible pour ce parcours.');
  }

  const questions = await db().question.findMany({
    where: { pathwayId },
    select: {
      id: true,
      statement: true,
      options: true,
      correctIndex: true,
      explanation: true,
    },
    orderBy: questionOrderBy,
  });
  if (questions.length === 0) {
    throw new ApiError(400, 'Aucune question n’est encore disponible pour ce parcours.');
  }

  const issue = answerSetIssue(
    questions.map((question) => question.id),
    answers,
  );
  if (issue) throw new ApiError(422, issue);

  const grading = gradeEvaluation(questions, answers, context.pathway.passingScore);

  const outcome = await db().$transaction(async (transaction) => {
    const attemptedToday = await transaction.evaluationAttempt.count({
      where: {
        userId,
        pathwayId,
        createdAt: { gte: startOfUtcDay() },
      },
    });
    if (attemptedToday >= MAX_DAILY_ATTEMPTS) {
      throw new ApiError(
        429,
        `Vous avez atteint la limite de ${MAX_DAILY_ATTEMPTS} tentatives par jour pour ce parcours.`,
        { retryAfterMs: msUntilNextUtcDay() },
      );
    }

    const existingValid = await transaction.certificate.findFirst({
      where: { userId, pathwayId, status: 'VALID' },
      select: { id: true },
    });
    if (existingValid) {
      throw new ApiError(409, 'Vous avez déjà obtenu un certificat pour ce parcours.');
    }
    const existingRevoked = await transaction.certificate.findFirst({
      where: { userId, pathwayId, status: 'REVOKED' },
      select: { id: true },
    });
    if (existingRevoked) {
      throw new ApiError(
        403,
        'Votre certificat pour ce parcours a été révoqué. Contactez l’administration.',
      );
    }

    const attempt = await transaction.evaluationAttempt.create({
      data: {
        userId,
        pathwayId,
        score: grading.score,
        passed: grading.passed,
      },
      select: { id: true, score: true, passed: true, createdAt: true },
    });

    let certificate: CertificateSummary | null = null;
    if (grading.passed) {
      const pathwayDetails = await transaction.pathway.findUnique({
        where: { id: pathwayId },
        select: {
          skills: true,
          steps: {
            select: { title: true },
            orderBy: { position: 'asc' },
          },
        },
      });

      certificate = await transaction.certificate.create({
        data: {
          code: generateCertificateCode(),
          userId,
          pathwayId,
          score: grading.score,
          skills: certificateSkillsFor({
            skills: pathwayDetails?.skills ?? [],
            steps: pathwayDetails?.steps ?? [],
          }),
          status: 'VALID',
        },
        select: certificateSelect,
      });
    }

    return { attempt, certificate };
  });

  return {
    attempt: outcome.attempt,
    result: {
      score: grading.score,
      passed: grading.passed,
      passingScore: grading.passingScore,
      correctCount: grading.correctCount,
      total: grading.total,
      corrections: grading.corrections,
    },
    certificate: outcome.certificate,
    attemptsRemaining: Math.max(0, MAX_DAILY_ATTEMPTS - (context.attemptedToday + 1)),
  };
}
