import 'server-only';

import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';

/** Données publiques : cache court pour éviter de solliciter PostgreSQL à chaque visite. */
export const getHomeData = unstable_cache(
  async () => {
    const [offers, offersCount, companiesCount, candidatesCount, applicationsCount] = await Promise.all([
      db().offer.findMany({
        where: { status: 'PUBLISHED' },
        include: { company: { select: { name: true, status: true } } },
        orderBy: { createdAt: 'desc' },
        take: 9,
      }),
      db().offer.count({ where: { status: 'PUBLISHED' } }),
      db().company.count({ where: { status: 'VERIFIED' } }),
      db().user.count({ where: { role: 'CANDIDATE', status: 'ACTIVE' } }),
      db().application.count(),
    ]);
    return { offers, offersCount, companiesCount, candidatesCount, applicationsCount };
  },
  ['cap-emploi-home-v1'],
  { revalidate: 60 },
);
