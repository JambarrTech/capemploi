'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { routes } from '@/lib/routes';
import { Button, Field, PageContainer } from '@/components/ui';
import { FormFeedback } from '@/components/ui/FormFeedback';

export interface ActivityFormInitial {
  id: string;
  title: string;
  type: string;
  date: string;
  location: string;
  capacity: number | null;
  description: string;
  organizer: string | null;
  deadline: string | null;
  eligibility: string | null;
  prize: string | null;
  registrationUrl: string | null;
  resultsUrl: string | null;
}

export function PublishActivityForm({ initial }: { initial?: ActivityFormInitial }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    type: initial?.type ?? 'ATELIER',
    date: initial?.date ?? '',
    location: initial?.location ?? '',
    capacity: initial?.capacity?.toString() ?? '',
    description: initial?.description ?? '',
    organizer: initial?.organizer ?? '',
    deadline: initial?.deadline ?? '',
    eligibility: initial?.eligibility ?? '',
    prize: initial?.prize ?? '',
    registrationUrl: initial?.registrationUrl ?? '',
    resultsUrl: initial?.resultsUrl ?? '',
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(initial ? `/api/activities/${initial.id}` : '/api/activities', {
        method: initial ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          capacity: form.capacity ? Number(form.capacity) : undefined,
          organizer: form.organizer || null,
          deadline: form.deadline || null,
          eligibility: form.eligibility || null,
          prize: form.prize || null,
          registrationUrl: form.registrationUrl || null,
          resultsUrl: form.resultsUrl || null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Impossible de publier l'activité.");
        return;
      }
      router.push(routes.company.dashboard);
      router.refresh();
    } catch {
      setError('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageContainer as="section" style={{ paddingTop: 32 }}>
      <div style={{ maxWidth: 720 }}>
        <Link
          href={routes.company.dashboard}
          className="text-muted"
          style={{ fontWeight: 500, textDecoration: 'underline' }}
        >
          Retour
        </Link>
        <div style={{ marginTop: 20 }}>
          <h1 style={{ fontSize: 40, fontWeight: 800 }}>{initial ? 'Modifier une activité' : 'Publier une activité'}</h1>
          <p className="text-muted" style={{ marginTop: 8, fontSize: 18 }}>
            Votre activité sera visible par les candidats.
          </p>
        </div>
        <form
          onSubmit={onSubmit}
          style={{
            marginTop: 24,
            border: '1px solid var(--color-border)',
            borderRadius: 12,
            padding: 32,
            boxSizing: 'border-box',
          }}
        >
          <Field label="Titre">
            <input
              className="input"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
            />
          </Field>
          <Field label="Type">
            <select
              className="input"
              value={form.type}
              onChange={(e) => set('type', e.target.value)}
            >
              <option value="ATELIER">Atelier</option>
              <option value="FORMATION">Formation</option>
              <option value="JOB_DATING">Job dating</option>
              <option value="HACKATHON">Hackathon</option>
              <option value="CONCOURS">Concours</option>
            </select>
          </Field>
          <Field label="Date">
            <input
              className="input"
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
              required
            />
          </Field>
          <Field label="Lieu">
            <input
              className="input"
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              required
            />
          </Field>
          <Field label="Capacité (facultatif)">
            <input
              className="input"
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => set('capacity', e.target.value)}
            />
          </Field>
          <Field label="Organisateur (facultatif)">
            <input
              className="input"
              value={form.organizer}
              onChange={(e) => set('organizer', e.target.value)}
              placeholder="Ex. CAP EMPLOI, université, entreprise"
            />
          </Field>
          <Field label="Date limite d'inscription (facultatif)">
            <input
              className="input"
              type="date"
              value={form.deadline}
              onChange={(e) => set('deadline', e.target.value)}
            />
          </Field>
          <Field label="Conditions de participation (facultatif)">
            <textarea
              className="input"
              style={{ height: 96, padding: '12px 16px', resize: 'vertical' }}
              value={form.eligibility}
              onChange={(e) => set('eligibility', e.target.value)}
            />
          </Field>
          <Field label="Prix ou récompense (facultatif)">
            <input
              className="input"
              value={form.prize}
              onChange={(e) => set('prize', e.target.value)}
            />
          </Field>
          <Field label="Lien d'inscription (facultatif)">
            <input
              className="input"
              type="url"
              value={form.registrationUrl}
              onChange={(e) => set('registrationUrl', e.target.value)}
              placeholder="https://..."
            />
          </Field>
          <Field label="Lien des résultats (facultatif)">
            <input
              className="input"
              type="url"
              value={form.resultsUrl}
              onChange={(e) => set('resultsUrl', e.target.value)}
              placeholder="https://..."
            />
          </Field>
          <Field label="Description">
            <textarea
              className="input"
              style={{ height: 140, padding: '12px 16px', resize: 'vertical' }}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              required
            />
          </Field>
          {error && <FormFeedback tone="error">{error}</FormFeedback>}
          <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Button type="submit" disabled={loading}>
              {loading ? 'Enregistrement…' : initial ? 'Enregistrer les modifications' : "Publier l'activité"}
            </Button>
            <Button href={routes.company.dashboard} variant="outline">
              Annuler
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
