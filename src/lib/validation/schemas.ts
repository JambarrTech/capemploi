import { z } from 'zod';

const emailField = z
  .string()
  .trim()
  .min(1, 'L’adresse e-mail est obligatoire.')
  .max(254)
  .email('Adresse e-mail invalide.')
  .transform((value) => value.toLowerCase());

const passwordField = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
  .max(72, 'Le mot de passe ne peut pas dépasser 72 caractères.');

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value ? value : undefined));

const optionalYear = z
  .union([
    z.coerce.number().int().min(2000).max(2100),
    z.literal(''),
    z.null(),
    z.undefined(),
  ])
  .transform((value) => (typeof value === 'number' ? value : undefined));

const optionalDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide (format attendu : AAAA-MM-JJ).')
  .optional()
  .or(z.literal(''))
  .transform((value) => (value ? value : undefined));

const httpUrl = z
  .string()
  .url('L’URL est invalide.')
  .refine(
    (value) => {
      try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    },
    'Seules les URL http ou https sont autorisées.',
  );

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .or(z.literal(''))
  .transform((value) => (value ? value : undefined))
  .pipe(httpUrl.optional());

const commaSeparatedValues = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) =>
      value
        ? value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, 12)
        : [],
    );

const signupBase = {
  name: z.string().trim().min(2, 'Le nom est obligatoire.').max(120),
  email: emailField,
  password: passwordField,
  phone: optionalText(30),
};

export const signupSchema = z.discriminatedUnion('role', [
  z.object({
    role: z.literal('CANDIDATE'),
    ...signupBase,
    city: optionalText(80),
    schoolName: optionalText(160),
    studyLevel: optionalText(80),
    studyField: optionalText(160),
    graduationYear: optionalYear,
  }),
  z.object({
    role: z.literal('COMPANY'),
    ...signupBase,
    contactName: optionalText(120),
    companyName: z.string().trim().min(2, 'La raison sociale est obligatoire.').max(160),
    ninea: z.string().trim().min(5, 'Le NINEA est obligatoire.').max(50),
    rccm: optionalText(80),
    sector: z.string().trim().min(2, 'Le secteur d’activité est obligatoire.').max(120),
    city: z.string().trim().min(2, 'La ville est obligatoire.').max(80),
    companyPhone: optionalText(30),
  }),
]);

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Le mot de passe est obligatoire.').max(72),
  adminOnly: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z.object({
  token: z.string().min(20, 'Jeton invalide.').max(200),
  password: passwordField,
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Le nom est obligatoire.').max(120),
  phone: optionalText(30),
  city: optionalText(80),
  headline: optionalText(140),
  bio: optionalText(3000),
  skills: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) =>
      value
        ? value
            .split(',')
            .map((skill) => skill.trim())
            .filter(Boolean)
            .slice(0, 20)
        : [],
    ),
  cvUrl: optionalUrl,
  schoolName: optionalText(160),
  studyLevel: optionalText(80),
  studyField: optionalText(160),
  graduationYear: optionalYear,
  degreeName: optionalText(160),
  availability: optionalText(160),
  interests: commaSeparatedValues(500),
  aiConsent: z.boolean().optional().default(false),
});

const offerType = z.enum([
  'EMPLOI',
  'STAGE',
  'ALTERNANCE',
  'FREELANCE',
  'STAGE_VACANCES',
  'JOB_ETUDIANT',
  'MISSION_FREELANCE_ETUDIANTE',
]);

export const offerSchema = z.object({
  title: z.string().trim().min(3, 'Le titre est obligatoire.').max(160),
  type: offerType,
  city: z.string().trim().min(2, 'La ville est obligatoire.').max(80),
  description: z
    .string()
    .trim()
    .min(20, 'Décrivez les missions (20 caractères minimum).')
    .max(5000),
  profile: z.string().trim().min(10, 'Décrivez le profil recherché.').max(5000),
  conditions: optionalText(2000),
  salary: optionalText(120),
  duration: optionalText(120),
  hoursPerWeek: z.coerce.number().int().positive().max(80).optional().nullable(),
  remote: z.boolean().optional().default(false),
  minimumAge: z.coerce.number().int().min(14).max(99).optional().nullable(),
  studentCharterAccepted: z.boolean().optional().default(false),
  deadline: optionalDate,
}).superRefine((data, context) => {
  const studentOpportunity = ['STAGE_VACANCES', 'JOB_ETUDIANT', 'MISSION_FREELANCE_ETUDIANTE'].includes(data.type);
  if (studentOpportunity && !data.studentCharterAccepted) {
    context.addIssue({ code: 'custom', path: ['studentCharterAccepted'], message: 'Confirmez le respect de la charte emploi étudiant.' });
  }
  if (studentOpportunity && !data.minimumAge) {
    context.addIssue({ code: 'custom', path: ['minimumAge'], message: 'Indiquez l’âge minimum requis.' });
  }
});

export const applicationSchema = z.object({
  coverLetter: optionalText(3000),
});

export const applicationUpdateSchema = z.object({
  status: z.enum(['SENT', 'REVIEWING', 'INTERVIEW', 'HIRED', 'REJECTED']),
});

export const postSchema = z.object({
  category: z.enum(['FORUM', 'PROJECT', 'QUESTION', 'HACKATHON']),
  title: z.string().trim().min(5, 'Le titre est obligatoire.').max(160),
  content: z.string().trim().min(10, 'Le contenu est trop court.').max(5000),
});

const activityType = z.enum(['ATELIER', 'FORMATION', 'JOB_DATING', 'HACKATHON', 'CONCOURS']);

export const activitySchema = z.object({
  title: z.string().trim().min(3, 'Le titre est obligatoire.').max(160),
  type: activityType,
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide (format attendu : AAAA-MM-JJ).'),
  location: z.string().trim().min(2, 'Le lieu est obligatoire.').max(200),
  capacity: z.coerce.number().int().positive().max(10000).optional(),
  description: z.string().trim().min(10, 'La description est trop courte.').max(3000),
  organizer: optionalText(160),
  deadline: optionalDate,
  eligibility: optionalText(1200),
  prize: optionalText(500),
  registrationUrl: optionalUrl,
  resultsUrl: optionalUrl,
});

export const adminCompanySchema = z.object({
  status: z.enum(['VERIFIED', 'REJECTED', 'PENDING']),
  reason: optionalText(500),
});

export const adminUserSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED']),
});

export const adminOfferSchema = z.object({
  status: z.enum(['PUBLISHED', 'CLOSED', 'DRAFT']),
});

export const adminPostSchema = z.object({
  status: z.enum(['PUBLISHED', 'HIDDEN']),
  reason: optionalText(1000),
}).superRefine((data, context) => {
  if (data.status === 'HIDDEN' && (!data.reason || data.reason.length < 10)) {
    context.addIssue({ code: 'custom', path: ['reason'], message: 'Une justification d’au moins 10 caractères est obligatoire.' });
  }
});

export const adminModeratorCreateSchema = z.object({
  name: z.string().trim().min(2, 'Le nom est obligatoire.').max(120),
  email: emailField,
  password: passwordField,
});

export const adminActivitySchema = z.object({
  status: z.enum(['PUBLISHED', 'CANCELLED']),
});

const pathwayLevel = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
const stepType = z.enum(['LESSON', 'WORKSHOP', 'PROJECT', 'INTERVIEW_SIM']);
const scorePercentField = z.coerce
  .number()
  .int('Le score doit être un entier.')
  .min(0, 'Le score doit être compris entre 0 et 100.')
  .max(100, 'Le score doit être compris entre 0 et 100.');
const pathwaySkillsField = z
  .array(z.string().trim().min(1, 'Une compétence ne peut pas être vide.').max(120))
  .max(20, '20 compétences maximum.');

export const pathwaySchema = z.object({
  title: z.string().trim().min(3, 'Le titre est obligatoire.').max(160),
  description: z
    .string()
    .trim()
    .min(20, 'La description doit contenir au moins 20 caractères.')
    .max(5000),
  level: pathwayLevel.default('BEGINNER'),
  passingScore: scorePercentField.default(80),
  skills: pathwaySkillsField.optional().default([]),
});

export const pathwayStepSchema = z.object({
  type: stepType,
  title: z.string().trim().min(3, 'Le titre est obligatoire.').max(160),
  content: z.string().trim().min(10, 'Le contenu est trop court.').max(8000),
  activityId: z.string().trim().optional().or(z.literal('')).transform((v) => (v ? v : undefined)),
});

export const pathwayCreateSchema = pathwaySchema.extend({
  steps: z.array(pathwayStepSchema).min(1, 'Ajoutez au moins une étape.').max(20),
  publish: z.boolean().optional().default(false),
});

export const pathwayStatusSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED', 'HIDDEN']),
  passingScore: scorePercentField.optional(),
  skills: pathwaySkillsField.optional(),
});

export const questionSchema = z.object({
  statement: z
    .string()
    .trim()
    .min(5, 'L’énoncé doit contenir au moins 5 caractères.')
    .max(2000),
  options: z
    .array(z.string().trim().min(1, 'Chaque option est obligatoire.').max(500))
    .length(4, 'Quatre options sont requises.'),
  correctIndex: z.coerce
    .number()
    .int('La bonne réponse doit être un entier.')
    .min(0, 'La bonne réponse doit être une option valide.')
    .max(3, 'La bonne réponse doit être une option valide.'),
  explanation: z
    .string()
    .trim()
    .min(5, 'L’explication doit contenir au moins 5 caractères.')
    .max(2000),
});

export const evaluationSubmitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().trim().min(1, 'Question invalide.').max(80),
        selectedIndex: z.coerce
          .number()
          .int('Réponse invalide.')
          .min(0, 'Réponse invalide.')
          .max(3, 'Réponse invalide.'),
      }),
    )
    .min(1, 'Répondez à toutes les questions.')
    .max(200),
});

export const certificateStatusSchema = z.object({
  status: z.enum(['VALID', 'REVOKED']),
});

export const stepCompleteSchema = z.object({
  completed: z.boolean().optional().default(true),
});

export const projectSubmissionSchema = z.object({
  submissionUrl: optionalUrl,
  submissionText: optionalText(5000),
}).refine((v) => v.submissionUrl || v.submissionText, {
  message: 'Ajoutez un lien ou un texte pour votre rendu.',
});

export const reviewSubmissionSchema = z.object({
  reviewStatus: z.enum(['VALIDATED', 'TO_REVISE']),
  reviewComment: optionalText(2000),
});

const cvScoreField = z.coerce.number().int().min(0).max(100);

const cvCriterionSchema = z.object({
  score: cvScoreField,
  comment: z.string().trim().min(1, 'Le commentaire est obligatoire.').max(1000),
});

const cvCriteriaSchema = z.object({
  structure: cvCriterionSchema,
  clarity: cvCriterionSchema,
  relevance: cvCriterionSchema,
  keywords: cvCriterionSchema,
  writing: cvCriterionSchema,
  potential: cvCriterionSchema,
});

const cvDiagnosticCoreSchema = z.object({
  globalScore: cvScoreField,
  criteria: cvCriteriaSchema,
  strengths: z.array(z.string().trim().min(1).max(500)).min(1).max(10),
  improvements: z.array(z.string().trim().min(1).max(500)).min(1).max(10),
  advice: z.array(z.string().trim().min(1).max(600)).min(1).max(10),
});

export const cvDiagnosticAiResultSchema = cvDiagnosticCoreSchema.extend({
  recommendedPathways: z
    .array(
      z.object({
        pathwayId: z.string().trim().min(1).max(60),
        reason: z.string().trim().min(1).max(600),
      }),
    )
    .max(3)
    .default([]),
});

export const cvDiagnosticStoredResultSchema = cvDiagnosticCoreSchema.extend({
  recommendedPathways: z
    .array(
      z.object({
        pathwayId: z.string().trim().min(1).max(60),
        title: z.string().trim().min(1).max(160),
        reason: z.string().trim().min(1).max(600),
      }),
    )
    .max(3),
});

export const cvDiagnosticTargetJobSchema = z
  .string()
  .trim()
  .min(2, 'Indiquez le métier visé.')
  .max(120, 'Le métier visé ne peut pas dépasser 120 caractères.');

export const CV_DIAGNOSTIC_MAX_TEXT_LENGTH = 20_000;

export const cvDiagnosticTextSchema = z
  .string()
  .trim()
  .min(200, 'Le texte du CV est trop court (200 caractères minimum).')
  .max(
    CV_DIAGNOSTIC_MAX_TEXT_LENGTH,
    'Le texte du CV ne peut pas dépasser 20 000 caractères.',
  );

export const cvDiagnosticRequestSchema = z.object({
  targetJob: cvDiagnosticTargetJobSchema,
  cvText: cvDiagnosticTextSchema,
});

export type CvDiagnosticAiResult = z.infer<typeof cvDiagnosticAiResultSchema>;
export type CvDiagnosticResult = z.infer<typeof cvDiagnosticStoredResultSchema>;
