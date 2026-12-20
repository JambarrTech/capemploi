import 'server-only';
import { extractText } from 'unpdf';
import { ApiError } from '@/lib/api/http';
import { CV_DIAGNOSTIC_MAX_TEXT_LENGTH } from '@/lib/validation/schemas';

export const MAX_CV_PDF_BYTES = 5 * 1024 * 1024;

export async function extractCvTextFromPdf(file: File): Promise<string> {
  if (file.size === 0) {
    throw new ApiError(400, 'Le fichier PDF est vide.');
  }

  if (file.size > MAX_CV_PDF_BYTES) {
    throw new ApiError(413, 'Le PDF dépasse la taille maximale autorisée (5 Mo).');
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const header = String.fromCharCode(...buffer.slice(0, 5));

  if (header !== '%PDF-') {
    throw new ApiError(400, "Le fichier fourni n'est pas un PDF valide.");
  }

  let extracted: string;
  try {
    const result = await extractText(buffer, { mergePages: true });
    extracted = result.text;
  } catch {
    throw new ApiError(
      422,
      "Impossible de lire ce PDF. Vérifiez qu'il n'est pas endommagé ou protégé par mot de passe.",
    );
  }

  const normalized = extracted.replace(/\u0000/g, '').replace(/\r\n?/g, '\n').trim();

  if (normalized.length < 200) {
    throw new ApiError(
      422,
      "Le PDF ne contient pas assez de texte exploitable. S'il s'agit d'un CV scanné, copiez-collez son texte.",
    );
  }

  if (normalized.length > CV_DIAGNOSTIC_MAX_TEXT_LENGTH) {
    throw new ApiError(413, 'Le texte extrait du PDF dépasse 20 000 caractères.');
  }

  return normalized;
}
