'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field } from '@/components/ui';
import { FormFeedback } from '@/components/ui/FormFeedback';

export function StepAction({
  pathwayId,
  stepId,
  stepType,
  completed,
  reviewStatus,
  submissionUrl,
  submissionText,
}: {
  pathwayId: string;
  stepId: string;
  stepType: string;
  completed: boolean;
  reviewStatus: string | null;
  submissionUrl: string | null;
  submissionText: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState(submissionUrl ?? '');
  const [text, setText] = useState(submissionText ?? '');

  async function complete() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pathways/${pathwayId}/steps/${stepId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Impossible de valider cette étape.');
        return;
      }
      router.refresh();
    } catch {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  async function submitProject() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pathways/${pathwayId}/steps/${stepId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionUrl: url || undefined, submissionText: text || undefined }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Impossible d’envoyer le rendu.');
        return;
      }
      router.refresh();
    } catch {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  if (completed) {
    return <span className="text-muted" style={{ fontSize: 14, fontWeight: 600 }}>Étape validée</span>;
  }

  if (stepType === 'PROJECT') {
    return (
      <div style={{ flex: '1 1 260px', maxWidth: 360 }}>
        <Field label="Lien du rendu (facultatif)">
          <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
        </Field>
        <Field label="Description du rendu">
          <textarea
            className="input"
            style={{ minHeight: 100, padding: '12px 16px', resize: 'vertical' }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Décrivez ce que vous avez réalisé"
          />
        </Field>
        {error && <FormFeedback tone="error">{error}</FormFeedback>}
        <Button type="button" disabled={loading} onClick={() => void submitProject()} style={{ marginTop: 8 }}>
          {loading ? 'Envoi…' : reviewStatus === 'TO_REVISE' ? 'Renvoyer le projet' : 'Envoyer le projet'}
        </Button>
        {reviewStatus === 'PENDING' && <p className="text-muted" style={{ marginTop: 8, fontSize: 13 }}>Rendu en attente de relecture.</p>}
      </div>
    );
  }

  return (
    <div>
      <Button type="button" variant="outline" disabled={loading} onClick={() => void complete()}>
        {loading ? 'Validation…' : 'Marquer comme terminée'}
      </Button>
      {error && <FormFeedback tone="error" style={{ marginTop: 8 }}>{error}</FormFeedback>}
    </div>
  );
}
