import 'server-only';
import { ApiError } from '@/lib/api/http';

const RESEND_EMAILS_URL = 'https://api.resend.com/emails';

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    };
    return entities[character]!;
  });
}

/** Envoie le lien de réinitialisation via Resend, sans dépendance cliente. */
export async function sendPasswordResetEmail(input: {
  to: string;
  name: string;
  resetUrl: string;
  idempotencyKey: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim();

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[auth] Lien de réinitialisation local : ${input.resetUrl}`);
      return;
    }
    throw new ApiError(503, "L'envoi des e-mails est temporairement indisponible.");
  }

  const greeting = escapeHtml(input.name || '');
  const url = escapeHtml(input.resetUrl);
  let response: Response;
  try {
    response = await fetch(RESEND_EMAILS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': input.idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: 'Réinitialisez votre mot de passe CAP EMPLOI',
        text: `Bonjour ${input.name},\n\nRéinitialisez votre mot de passe : ${input.resetUrl}\n\nCe lien expire dans une heure. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.`,
        html: `<p>Bonjour ${greeting},</p><p>Vous avez demandé la réinitialisation de votre mot de passe CAP EMPLOI.</p><p><a href="${url}">Réinitialiser mon mot de passe</a></p><p>Ce lien expire dans une heure. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>`,
        tags: [{ name: 'category', value: 'password_reset' }],
      }),
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(503, "L'envoi des e-mails est temporairement indisponible.");
  }

  if (!response.ok) {
    console.error('[email] password reset delivery failed', { status: response.status });
    throw new ApiError(503, "L'envoi des e-mails est temporairement indisponible.");
  }
}
