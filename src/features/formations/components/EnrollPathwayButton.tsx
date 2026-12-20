'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { FormFeedback } from '@/components/ui/FormFeedback';

export function EnrollPathwayButton({ pathwayId }: { pathwayId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enroll() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pathways/${pathwayId}/enroll`, { method: 'POST' });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Impossible de s'inscrire.");
        return;
      }
      router.refresh();
    } catch {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button type="button" style={{ width: '100%' }} disabled={loading} onClick={() => void enroll()}>
        {loading ? 'Inscription…' : 'S’inscrire au parcours'}
      </Button>
      {error && <FormFeedback tone="error" style={{ marginTop: 10 }}>{error}</FormFeedback>}
    </div>
  );
}
