import 'server-only';
import { createHash } from 'node:crypto';
import { db } from '@/lib/db';

type AuditEvent = {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
  ip?: string | null;
};

export async function audit(event: AuditEvent): Promise<void> {
  const salt = process.env.AUDIT_IP_SALT;
  const ipHash = event.ip && salt
    ? createHash('sha256').update(`${salt}:${event.ip}`).digest('hex')
    : null;
  await db().auditLog.create({
    data: {
      actorId: event.actorId ?? null,
      action: event.action,
      entityType: event.entityType,
      entityId: event.entityId ?? null,
      metadata: event.metadata,
      ipHash,
    },
  });
}
