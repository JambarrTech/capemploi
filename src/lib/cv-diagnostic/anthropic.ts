import 'server-only';
import { ApiError } from '@/lib/api/http';
import {
  cvDiagnosticAiResultSchema,
  type CvDiagnosticResult,
} from '@/lib/validation/schemas';
import { buildCvDiagnosticPrompt, type PathwayOption } from './prompt';

const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

export interface AnalyzeCvInput {
  cvText: string;
  targetJob: string;
  pathways: PathwayOption[];
}

function extractResponseText(payload: unknown): string {
  if (typeof payload !== 'object' || payload === null || !('content' in payload)) {
    throw new ApiError(502, "Le service d'analyse a renvoyé une réponse inexploitable.");
  }

  const content = (payload as { content?: unknown }).content;
  if (!Array.isArray(content)) {
    throw new ApiError(502, "Le service d'analyse a renvoyé une réponse inexploitable.");
  }

  const text = content
    .filter(
      (block): block is { type?: unknown; text?: unknown } =>
        typeof block === 'object' && block !== null,
    )
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text as string)
    .join('\n')
    .trim();

  if (!text) {
    throw new ApiError(502, "Le service d'analyse a renvoyé une réponse vide.");
  }

  return text;
}

function parseJsonObject(raw: string): unknown {
  const withoutFence = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = withoutFence.indexOf('{');
  const end = withoutFence.lastIndexOf('}');

  if (start === -1 || end <= start) {
    throw new ApiError(502, "Le service d'analyse a renvoyé une réponse illisible.");
  }

  try {
    return JSON.parse(withoutFence.slice(start, end + 1));
  } catch {
    throw new ApiError(502, "Le service d'analyse a renvoyé une réponse illisible.");
  }
}

export async function analyzeCvWithAnthropic(input: AnalyzeCvInput): Promise<CvDiagnosticResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const model = process.env.CV_DIAGNOSTIC_MODEL?.trim();

  if (!apiKey || !model) {
    throw new ApiError(503, "Le service d'analyse de CV n'est pas configuré. Réessayez plus tard.");
  }

  const { system, user } = buildCvDiagnosticPrompt(input);
  let response: Response;

  try {
    response = await fetch(ANTHROPIC_MESSAGES_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model,
        max_tokens: 3000,
        temperature: 0.2,
        system,
        messages: [{ role: 'user', content: user }],
      }),
      signal: AbortSignal.timeout(45_000),
      cache: 'no-store',
    });
  } catch (error) {
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      throw new ApiError(504, "Le service d'analyse n'a pas répondu à temps. Réessayez.");
    }
    throw new ApiError(503, "Le service d'analyse est momentanément indisponible. Réessayez plus tard.");
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new ApiError(
        503,
        "Le service d'analyse est momentanément saturé. Réessayez dans quelques minutes.",
      );
    }
    if ([400, 401, 403, 404].includes(response.status)) {
      throw new ApiError(503, "Le service d'analyse est indisponible pour le moment.");
    }
    throw new ApiError(502, "Le service d'analyse a rencontré une erreur. Réessayez plus tard.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(502, "Le service d'analyse a renvoyé une réponse inexploitable.");
  }

  const parsed = cvDiagnosticAiResultSchema.safeParse(
    parseJsonObject(extractResponseText(payload)),
  );

  if (!parsed.success) {
    throw new ApiError(502, "Le service d'analyse a renvoyé une réponse inexploitable.");
  }

  const pathwaysById = new Map(input.pathways.map((pathway) => [pathway.id, pathway]));
  const seen = new Set<string>();
  const recommendedPathways: CvDiagnosticResult['recommendedPathways'] = [];

  for (const recommendation of parsed.data.recommendedPathways) {
    const pathway = pathwaysById.get(recommendation.pathwayId);
    if (!pathway || seen.has(recommendation.pathwayId)) continue;
    seen.add(recommendation.pathwayId);
    recommendedPathways.push({
      pathwayId: pathway.id,
      title: pathway.title,
      reason: recommendation.reason,
    });
    if (recommendedPathways.length >= 3) break;
  }

  return {
    ...parsed.data,
    recommendedPathways,
  };
}
