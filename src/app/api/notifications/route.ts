import { db } from '@/lib/db';
import { json, runApi } from '@/lib/api/http';
import { requireApiSession } from '@/lib/auth/guards';

export async function GET(request: Request) {
  return runApi(request, async () => {
    const user = await requireApiSession(['CANDIDATE', 'COMPANY', 'ADMIN']);
    const notifications = await db().notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return json({ notifications, unread: notifications.filter((item) => !item.readAt).length });
  });
}
