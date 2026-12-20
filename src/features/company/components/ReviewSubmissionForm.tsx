'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, FormFeedback } from '@/components/ui';

export function ReviewSubmissionForm({
  id,
  submissionUrl,
  submissionText,
}: {
  id: string;
  submissionUrl: string | null;
  submissionText: string | null;
}) {
  const router = useRouter();
  const [reviewStatus, setReviewStatus] = useState('VALIDATED');
  const [reviewComment, setReviewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function review() {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch(`/api/pathways/submissions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewStatus,
          reviewComment: reviewComment || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Impossible de relire ce rendu.');
        return;
      }
      setSuccess(true);
      router.refresh();
    } catch {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginTop: 16, borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
      {submissionUrl && (
        <p style={{ marginBottom: 8 }}>
          <a
            href={submissionUrl}
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
          >
            Voir le rendu
          </a>
        </p>
      )}
      {submissionText && (
        <p className="text-muted" style={{ fontSize: 14, lineHeight: 1.7 }}>
          {submissionText}
        </p>
      )}
      <Field label="Décision">
        <select
          className="input"
          value={reviewStatus}
          onChange={(event) => setReviewStatus(event.target.value)}
        >
          <option value="VALIDATED">Valider le projet</option>
          <option value="TO_REVISE">Demander une reprise</option>
        </select>
      </Field>
      <Field label="Commentaire (facultatif)">
        <textarea
          className="input"
          style={{ minHeight: 90, padding: '12px 16px', resize: 'vertical' }}
          value={reviewComment}
          onChange={(event) => setReviewComment(event.target.value)}
          placeholder="Expliquez votre décision au candidat"
        />
      </Field>
      {error && <FormFeedback tone="error">{error}</FormFeedback>}
      {success && <FormFeedback tone="success">Relecture enregistrée.</FormFeedback>}
      <Button
        type="button"
        disabled={loading}
        onClick={() => void review()}
        style={{ marginTop: 12 }}
      >
        {loading ? 'Enregistrement…' : 'Envoyer la décision'}
      </Button>
    </div>
  );
}
