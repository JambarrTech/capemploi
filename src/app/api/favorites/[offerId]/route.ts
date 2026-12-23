import { db } from '@/lib/db';
import { ApiError, json, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';

export async function GET(request: Request, { params }: { params: Promise<{ offerId: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { offerId } = await params;
    const favorite = await db().favoriteOffer.findUnique({ where: { userId_offerId: { userId: user.id, offerId } } });
    return json({ saved: Boolean(favorite) });
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ offerId: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { offerId } = await params;
    const offer = await db().offer.findFirst({ where: { id: offerId, status: 'PUBLISHED' }, select: { id: true } });
    if (!offer) throw new ApiError(404, 'Offre introuvable.');
    await db().favoriteOffer.upsert({
      where: { userId_offerId: { userId: user.id, offerId } },
      update: {},
      create: { userId: user.id, offerId },
    });
    return json({ saved: true });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ offerId: string }> }) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE']);
    const { offerId } = await params;
    await db().favoriteOffer.deleteMany({ where: { userId: user.id, offerId } });
    return json({ saved: false });
  });
}
