import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth/password';
import { hashToken } from '@/lib/auth/tokens';
import { ApiError, clientIp, json, parseBody, rateLimit, runApi } from '@/lib/api/http';
import { resetPasswordSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  return runApi(request, async () => {
    await rateLimit(`reset:${clientIp(request)}`, 5, 15 * 60 * 1000);

    const data = await parseBody(request, resetPasswordSchema);

    const passwordHash = await hashPassword(data.password);
    const tokenHash = hashToken(data.token);
    await db().$transaction(async (tx) => {
      const record = await tx.passwordResetToken.findUnique({
        where: { tokenHash },
        include: { user: true },
      });
      const now = new Date();

      if (!record || record.usedAt || record.expiresAt <= now) {
        throw new ApiError(400, 'Ce lien de réinitialisation est invalide ou expiré.');
      }
      if (record.user.status !== 'ACTIVE') {
        throw new ApiError(403, 'Ce compte est suspendu.');
      }

      // La condition sur usedAt empêche deux requêtes simultanées d'utiliser
      // le même jeton de réinitialisation.
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: record.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) {
        throw new ApiError(400, 'Ce lien de réinitialisation est invalide ou expiré.');
      }

      await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
      await tx.passwordResetToken.deleteMany({
        where: { userId: record.userId, usedAt: null, id: { not: record.id } },
      });
      await tx.session.deleteMany({ where: { userId: record.userId } });
    });

    return json({ ok: true, message: 'Votre mot de passe a été mis à jour.' });
  });
}
