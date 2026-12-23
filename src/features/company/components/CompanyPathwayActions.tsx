'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui';

export function CompanyPathwayActions({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function archiveOrDelete(method: 'PATCH' | 'DELETE') {
    setLoading(true);
    try {
      const response = await fetch(`/api/pathways/${id}`, {
        method,
        headers: method === 'PATCH' ? { 'Content-Type': 'application/json' } : undefined,
        body: method === 'PATCH' ? JSON.stringify({ status: 'HIDDEN' }) : undefined,
      });
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      window.alert('Action impossible. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button type="button" variant="outline" size="sm" disabled={loading} onClick={() => archiveOrDelete('PATCH')}>
        Archiver
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={loading}
        onClick={() => {
          if (window.confirm('Supprimer ce parcours et les inscriptions associées ?')) void archiveOrDelete('DELETE');
        }}
      >
        Supprimer
      </Button>
    </div>
  );
}
