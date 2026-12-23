import { db } from '@/lib/db';
import { ApiError, json, parseBody, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';
import { pathwayCreateSchema, pathwayStatusSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

const updateSchema = z.union([pathwayStatusSchema, pathwayCreateSchema]);

async function requirePathwayOwner(id: string) {
  const user = await requireApiSession(['ADMIN', 'COMPANY']);
  const existing = await db().pathway.findUnique({
    where: { id },
    include: { steps: { orderBy: { position: 'asc' } } },
  });
  if (!existing) throw new ApiError(404, 'Parcours introuvable.');
  if (user.role === 'COMPANY') {
    if (user.company?.status !== 'VERIFIED') {
      throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
    }
    if (existing.creatorId !== user.id && existing.companyId !== user.company.id) {
      throw new ApiError(403, 'Vous ne pouvez pas modifier ce parcours.');
    }
  }
  return existing;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { id } = await params;
    const data = await parseBody(request, updateSchema);
    const existing = await requirePathwayOwner(id);

<<<<<<< HEAD
    if ('status' in data) {
      const pathway = await db().pathway.update({
        where: { id },
        data: { status: data.status, publishedAt: data.status === 'PUBLISHED' ? new Date() : undefined },
        select: { id: true, status: true },
      });
      return json({ pathway });
    }

    const status = data.publish ? 'PUBLISHED' : 'DRAFT';
    const pathway = await db().$transaction(async (tx) => {
      await tx.pathway.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          level: data.level,
          status,
          publishedAt: status === 'PUBLISHED' ? new Date() : null,
        },
      });
      const retainedStepIds = existing.steps.slice(0, data.steps.length).map((step) => step.id);
      if (existing.steps.length > data.steps.length) {
        await tx.pathwayStep.deleteMany({ where: { pathwayId: id, id: { notIn: retainedStepIds } } });
      }
      for (const [index, step] of data.steps.entries()) {
        const current = existing.steps[index];
        const values = {
          position: index + 1,
          type: step.type,
          title: step.title,
          content: step.content,
          activityId: step.activityId ?? null,
        };
        if (current) await tx.pathwayStep.update({ where: { id: current.id }, data: values });
        else await tx.pathwayStep.create({ data: { pathwayId: id, ...values } });
      }
      return tx.pathway.findUnique({ where: { id }, include: { steps: { orderBy: { position: 'asc' } } } });
=======
    const existing = await db().pathway.findUnique({
      where: { id },
      select: { id: true, creatorId: true, companyId: true, status: true, publishedAt: true },
    });
    if (!existing) throw new ApiError(404, 'Parcours introuvable.');

    if (user.role === 'COMPANY') {
      if (user.company?.status !== 'VERIFIED') {
        throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
      }
      const owns = existing.creatorId === user.id || existing.companyId === user.company.id;
      if (!owns) throw new ApiError(403, 'Vous ne pouvez pas modifier ce parcours.');
      if (data.status === 'PUBLISHED' && user.company.status !== 'VERIFIED') {
        throw new ApiError(403, "Le compte entreprise doit être validé par l'administration.");
      }
    }

    const pathway = await db().pathway.update({
      where: { id },
      data: {
        status: data.status,
        publishedAt:
          data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED'
            ? new Date()
            : existing.publishedAt,
        ...(data.passingScore !== undefined ? { passingScore: data.passingScore } : {}),
        ...(data.skills !== undefined ? { skills: data.skills } : {}),
      },
      select: { id: true, status: true },
>>>>>>> 7f78bc5279decf6616d1e5eb7a3ddfe6a86dcaa0
    });
    return json({ pathway });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return runApi(request, async () => {
    const { id } = await params;
    await requirePathwayOwner(id);
    await db().pathway.delete({ where: { id } });
    return json({ ok: true });
  });
}
