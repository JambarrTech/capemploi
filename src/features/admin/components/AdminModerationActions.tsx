'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';

export function AdminModerationActions({
  endpoint,
  actions,
  canDelete = false,
  requiresJustification = false,
}: {
  endpoint: string;
  actions: Array<{ label: string; status: string; variant?: 'primary' | 'outline' }>;
  canDelete?: boolean;
  requiresJustification?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function requestReason(label: string): string | null {
    const reason = window.prompt(`Justification obligatoire : ${label}`)?.trim() ?? '';
    if (reason.length < 10) {
      window.alert('La justification doit contenir au moins 10 caractères.');
      return null;
    }
    return reason;
  }

  async function update(status: string) {
    const reason = requiresJustification && status === 'HIDDEN' ? requestReason('masquage de la publication') : null;
    if (requiresJustification && status === 'HIDDEN' && !reason) return;
    setLoading(status);
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, ...(reason ? { reason } : {}) }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Action impossible.');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Erreur réseau.');
    } finally {
      setLoading(null);
    }
  }

  async function remove() {
    const reason = requiresJustification ? requestReason('suppression de la publication') : null;
    if (requiresJustification && !reason) return;
    if (!window.confirm('Supprimer définitivement cet élément ? Cette action ne peut pas être annulée.')) return;
    setLoading('delete');
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: reason ? { 'Content-Type': 'application/json' } : undefined,
        body: reason ? JSON.stringify({ reason }) : undefined,
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Suppression impossible.');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Erreur réseau.');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div style={{ display: 'grid', justifyItems: 'end', gap: 6 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 6 }}>
        {actions.map((action) => (
          <Button key={action.status} type="button" size="sm" variant={action.variant === 'outline' ? 'outline' : undefined} disabled={loading !== null} onClick={() => update(action.status)}>
            {loading === action.status ? 'Mise à jour…' : action.label}
          </Button>
        ))}
        {canDelete && <Button type="button" size="sm" variant="outline" disabled={loading !== null} onClick={remove}>{loading === 'delete' ? 'Suppression…' : 'Supprimer'}</Button>}
      </div>
      {error && <span role="alert" style={{ color: '#9b1c1c', fontSize: 12 }}>{error}</span>}
    </div>
  );
}
