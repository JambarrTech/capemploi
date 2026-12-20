'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, FormFeedback } from '@/components/ui';

export function AdminCertificateActions({
  id,
  status,
}: {
  id: string;
  status: 'VALID' | 'REVOKED';
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    const nextStatus = current === 'VALID' ? 'REVOKED' : 'VALID';
    if (
      nextStatus === 'REVOKED' &&
      !window.confirm(
        'Révoquer ce certificat ? Il ne pourra plus être téléchargé et la vérification publique indiquera qu’il est révoqué.',
      )
    ) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/certificates/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        certificate?: { status?: 'VALID' | 'REVOKED' };
      };
      if (!res.ok) {
        setError(data.error ?? 'Impossible de modifier ce certificat.');
        return;
      }
      setCurrent(data.certificate?.status ?? nextStatus);
      router.refresh();
    } catch {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minWidth: 150 }}>
      <Button
        type="button"
        size="sm"
        variant={current === 'VALID' ? 'outline' : 'solid'}
        disabled={loading}
        onClick={() => void toggle()}
        style={{ padding: '8px 12px' }}
      >
        {loading ? 'Enregistrement…' : current === 'VALID' ? 'Révoquer' : 'Rétablir'}
      </Button>
      {error && (
        <FormFeedback tone="error" style={{ marginTop: 6, padding: '6px 8px', fontSize: 12 }}>
          {error}
        </FormFeedback>
      )}
    </div>
  );
}
