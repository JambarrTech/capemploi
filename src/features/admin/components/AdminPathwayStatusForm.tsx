'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, FormFeedback } from '@/components/ui';

export function AdminPathwayStatusForm({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function save() {
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/admin/pathways/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: value }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMessage(data.error ?? 'Impossible de modifier le statut.');
        return;
      }
      setMessage('Statut mis à jour.');
      router.refresh();
    } catch {
      setMessage('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 180 }}>
      <Field label="Statut">
        <select className="input" value={value} onChange={(event) => setValue(event.target.value)}>
          <option value="DRAFT">Brouillon</option>
          <option value="PUBLISHED">Publié</option>
          <option value="HIDDEN">Masqué</option>
        </select>
      </Field>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={loading}
        onClick={() => void save()}
        style={{ padding: '8px 12px' }}
      >
        {loading ? 'Enregistrement…' : 'Modifier'}
      </Button>
      {message && (
        <FormFeedback tone={message === 'Statut mis à jour.' ? 'success' : 'error'} style={{ marginTop: 0 }}>
          {message}
        </FormFeedback>
      )}
    </div>
  );
}
