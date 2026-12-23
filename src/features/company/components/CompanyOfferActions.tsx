'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';

export function CompanyOfferActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function request(method: 'PATCH' | 'DELETE', body?: unknown) {
    setLoading(true);
    try {
      const response = await fetch(`/api/offers/${id}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      window.alert('Action impossible pour le moment. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button type="button" size="sm" variant="outline" disabled={loading} onClick={() => request('PATCH', { status: status === 'PUBLISHED' ? 'CLOSED' : 'PUBLISHED' })}>
        {status === 'PUBLISHED' ? 'Fermer' : 'Publier'}
      </Button>
      <Button type="button" size="sm" variant="outline" disabled={loading} onClick={() => { if (window.confirm('Supprimer cette offre et ses candidatures ?')) request('DELETE'); }}>
        Supprimer
      </Button>
    </div>
  );
}
