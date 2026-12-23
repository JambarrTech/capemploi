import 'server-only';
import { db } from '@/lib/db';
import { ApiError } from '@/lib/api/http';
import type { SessionUser } from '@/lib/auth/types';

export type ManagedPathway = {
  id: string;
  title: string;
  status: string;
  creatorId: string;
  companyId: string | null;
  passingScore: number;
  skills: string[];
};

/**
 * Contrôle d'accès pour la gestion des questions et réglages d'un parcours :
 * administrateur, ou entreprise vérifiée propriétaire du parcours.
 */
export async function requireManagedPathway(
  user: SessionUser,
  pathwayId: string,
): Promise<ManagedPathway> {
  const pathway = await db().pathway.findUnique({
    where: { id: pathwayId },
    select: {
      id: true,
      title: true,
      status: true,
      creatorId: true,
      companyId: true,
      passingScore: true,
      skills: true,
    },
  });
  if (!pathway) throw new ApiError(404, 'Parcours introuvable.');

  if (user.role === 'ADMIN') return pathway;

  if (user.role !== 'COMPANY' || user.company?.status !== 'VERIFIED') {
    throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
  }

  const owns =
    pathway.creatorId === user.id ||
    (pathway.companyId !== null && pathway.companyId === user.company.id);
  if (!owns) {
    throw new ApiError(403, 'Vous ne pouvez pas gérer les questions de ce parcours.');
  }

  return pathway;
}
