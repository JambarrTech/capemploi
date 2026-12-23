import { db } from '@/lib/db';
import { requireApiSession } from '@/lib/auth/guards';
import { ApiError, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { analyzeCvWithAnthropic } from '@/lib/cv-diagnostic/anthropic';
import { maskPersonalData } from '@/lib/cv-diagnostic/mask';
import { extractCvTextFromPdf } from '@/lib/cv-diagnostic/pdf';
import {
  cvDiagnosticRequestSchema,
  cvDiagnosticTargetJobSchema,
  cvDiagnosticTextSchema,
} from '@/lib/validation/schemas';

export const runtime = 'nodejs';
export const maxDuration = 60;

async function readInput(request: Request): Promise<{ targetJob: string; cvText: string }> {
  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();

  if (contentType.includes('multipart/form-data')) {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ApiError(400, 'Formulaire invalide.');
    }

    const targetJob = cvDiagnosticTargetJobSchema.parse(form.get('targetJob'));
    const file = form.get('file');

    if (!file || typeof file === 'string') {
      throw new ApiError(400, 'Ajoutez un fichier PDF ou collez le texte de votre CV.');
    }

    return { targetJob, cvText: await extractCvTextFromPdf(file) };
  }

  const data = await parseBody(request, cvDiagnosticRequestSchema);
  return { targetJob: data.targetJob, cvText: data.cvText };
}

export async function POST(request: Request) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);

    // Le traitement de CV est volontairement opt-in : une clé fournisseur
    // présente ne suffit pas à l'activer par erreur après un déploiement.
    if (process.env.CV_DIAGNOSTIC_ENABLED !== 'true') {
      throw new ApiError(503, "Le diagnostic IA est temporairement désactivé.");
    }

    const candidate = await db().user.findUnique({
      where: { id: user.id },
      select: { aiConsentAt: true, aiConsentVersion: true },
    });
    if (!candidate?.aiConsentAt || !candidate.aiConsentVersion) {
      throw new ApiError(
        403,
        "Votre consentement explicite est requis avant l'analyse IA du CV. Vous pouvez l'activer ou le retirer depuis votre profil.",
      );
    }

    await rateLimit(
      `cv-diagnostic:${user.id}`,
      5,
      24 * 60 * 60 * 1000,
      'Vous avez atteint la limite de 5 diagnostics par jour. Réessayez demain.',
    );

    const input = await readInput(request);

    const maskedTargetJob = cvDiagnosticTargetJobSchema.safeParse(
      maskPersonalData(input.targetJob),
    );
    if (!maskedTargetJob.success) {
      throw new ApiError(
        400,
        maskedTargetJob.error.issues[0]?.message ?? 'Indiquez le métier visé.',
      );
    }

    const maskedCvText = cvDiagnosticTextSchema.safeParse(maskPersonalData(input.cvText));
    if (!maskedCvText.success) {
      throw new ApiError(
        422,
        maskedCvText.error.issues[0]?.message ??
          'Le texte du CV exploitable est trop court.',
      );
    }

    const pathways = await db().pathway.findMany({
      where: { status: 'PUBLISHED' },
      select: { id: true, title: true, level: true, description: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const result = await analyzeCvWithAnthropic({
      cvText: maskedCvText.data,
      targetJob: maskedTargetJob.data,
      pathways,
    });

    const saved = await db().cvDiagnostic.create({
      data: {
        userId: user.id,
        targetJob: maskedTargetJob.data,
        overallScore: result.globalScore,
        structureScore: result.criteria.structure.score,
        clarityScore: result.criteria.clarity.score,
        relevanceScore: result.criteria.relevance.score,
        keywordsScore: result.criteria.keywords.score,
        writingScore: result.criteria.writing.score,
        potentialScore: result.criteria.potential.score,
        result,
      },
      select: { id: true, createdAt: true },
    });

    return json(
      {
        diagnostic: {
          id: saved.id,
          targetJob: maskedTargetJob.data,
          overallScore: result.globalScore,
          scores: {
            structure: result.criteria.structure.score,
            clarity: result.criteria.clarity.score,
            relevance: result.criteria.relevance.score,
            keywords: result.criteria.keywords.score,
            writing: result.criteria.writing.score,
            potential: result.criteria.potential.score,
          },
          result,
          createdAt: saved.createdAt,
        },
      },
      { status: 201 },
    );
  });
}
