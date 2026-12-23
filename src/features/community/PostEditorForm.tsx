'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field } from '@/components/ui';
import { FormFeedback } from '@/components/ui/FormFeedback';

type PostCategory = 'FORUM' | 'PROJECT' | 'QUESTION' | 'HACKATHON';

type PostInitial = { id: string; category: PostCategory; title: string; content: string };

export function PostEditorForm({ cancelHref, initial }: { cancelHref: string; initial?: PostInitial }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    category: initial?.category ?? ('FORUM' as PostCategory),
    title: initial?.title ?? '',
    content: initial?.content ?? '',
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(initial ? `/api/posts/${initial.id}` : '/api/posts', {
        method: initial ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? 'Impossible de publier pour le moment.');
        return;
      }
      router.push('/communaute');
      router.refresh();
    } catch {
      setError('Erreur réseau. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <Field label="Catégorie">
        <select
          className="input"
          value={form.category}
          onChange={(event) => setForm((value) => ({ ...value, category: event.target.value as PostCategory }))}
        >
          <option value="FORUM">Forum</option>
          <option value="PROJECT">Projet</option>
          <option value="QUESTION">Question</option>
          <option value="HACKATHON">Hackathon</option>
        </select>
      </Field>
      <Field label="Titre">
        <input
          className="input"
          value={form.title}
          onChange={(event) => setForm((value) => ({ ...value, title: event.target.value }))}
          minLength={5}
          maxLength={160}
          required
        />
      </Field>
      <Field label="Contenu">
        <textarea
          className="input"
          style={{ height: 200, padding: '12px 16px', resize: 'vertical' }}
          value={form.content}
          onChange={(event) => setForm((value) => ({ ...value, content: event.target.value }))}
          minLength={10}
          maxLength={5000}
          required
        />
      </Field>
      {error && <FormFeedback tone="error">{error}</FormFeedback>}
      <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Button type="submit" disabled={loading}>{loading ? 'Publication…' : 'Publier'}</Button>
        <Button href={cancelHref} variant="outline">Annuler</Button>
      </div>
    </form>
  );
}
