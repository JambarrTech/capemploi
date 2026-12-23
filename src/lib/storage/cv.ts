import 'server-only';

import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { ApiError } from '@/lib/api/http';

const ALLOWED_MIME_TYPES = new Set(['application/pdf']);
const MAX_BYTES = Number(process.env.CV_UPLOAD_MAX_BYTES ?? 5 * 1024 * 1024);

function config() {
  const url = process.env.SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_CV_BUCKET ?? 'private-cvs';
  if (!url || !serviceRole) {
    throw new ApiError(503, 'Le dépôt sécurisé de CV n’est pas encore configuré.');
  }
  return { url, serviceRole, bucket };
}

function client() {
  const { url, serviceRole } = config();
  return createClient(url, serviceRole, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function validateCvFile(input: { filename: string; mimeType: string; sizeBytes: number }) {
  if (!ALLOWED_MIME_TYPES.has(input.mimeType)) throw new ApiError(422, 'Seuls les CV au format PDF sont acceptés.');
  if (!Number.isInteger(input.sizeBytes) || input.sizeBytes < 1 || input.sizeBytes > MAX_BYTES) {
    throw new ApiError(422, `Le fichier doit faire entre 1 octet et ${Math.floor(MAX_BYTES / 1024 / 1024)} Mo.`);
  }
  if (!input.filename.toLowerCase().endsWith('.pdf')) throw new ApiError(422, 'L’extension du fichier doit être .pdf.');
}

export async function createCvUpload(userId: string, filename: string) {
  const { bucket } = config();
  const storageKey = `${userId}/${randomUUID()}.pdf`;
  const { data, error } = await client().storage.from(bucket).createSignedUploadUrl(storageKey);
  if (error || !data) throw new ApiError(502, 'Impossible de préparer le dépôt du CV.');
  return { bucket, storageKey, token: data.token, signedUrl: data.signedUrl };
}

export async function createCvDownload(storageKey: string) {
  const { bucket } = config();
  const { data, error } = await client().storage.from(bucket).createSignedUrl(storageKey, 60, { download: true });
  if (error || !data) throw new ApiError(502, 'Impossible de préparer le téléchargement du CV.');
  return data.signedUrl;
}

export async function removeCv(storageKey: string) {
  const { bucket } = config();
  const { error } = await client().storage.from(bucket).remove([storageKey]);
  if (error) throw new ApiError(502, 'Impossible de supprimer le CV du stockage sécurisé.');
}
