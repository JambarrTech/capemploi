'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui';

export function PostOwnerActions({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function remove() {
    if (!window.confirm('Supprimer cette publication ?')) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      window.alert('Suppression impossible. Réessayez.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
      <Button href={`/communaute/${id}/modifier`} variant="outline" size="sm">Modifier</Button>
      <Button type="button" variant="outline" size="sm" disabled={loading} onClick={() => void remove()}>Supprimer</Button>
    </div>
  );
}
