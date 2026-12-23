'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, FormFeedback } from '@/components/ui';

type StepDraft = {
  id?: string;
  type: string;
  title: string;
  content: string;
  activityId: string;
};

type ActivityOption = {
  id: string;
  title: string;
};

export type PathwayFormInitial = {
  id: string;
  title: string;
  description: string;
  level: string;
  status: string;
  steps: StepDraft[];
};

const emptyStep = (): StepDraft => ({ type: 'LESSON', title: '', content: '', activityId: '' });

const stepTypes = [
  { value: 'LESSON', label: 'Leçon' },
  { value: 'WORKSHOP', label: 'Atelier' },
  { value: 'PROJECT', label: 'Projet' },
  { value: 'INTERVIEW_SIM', label: 'Simulation d’entretien' },
];

export function CreatePathwayForm({ activities, initial }: { activities: ActivityOption[]; initial?: PathwayFormInitial }) {
  const router = useRouter();
  const [form, setForm] = useState({ title: initial?.title ?? '', description: initial?.description ?? '', level: initial?.level ?? 'BEGINNER' });
  const [steps, setSteps] = useState<StepDraft[]>(initial?.steps.length ? initial.steps : [emptyStep()]);
  const [publish, setPublish] = useState(initial?.status === 'PUBLISHED');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  function setField(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setStep(index: number, key: keyof StepDraft, value: string) {
    setSteps((current) =>
      current.map((step, position) => (position === index ? { ...step, [key]: value } : step)),
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch(initial ? `/api/pathways/${initial.id}` : '/api/pathways', {
        method: initial ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          level: form.level,
          publish,
          steps: steps.map((step) => ({
            type: step.type,
            title: step.title,
            content: step.content,
            activityId: step.activityId || undefined,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({ tone: 'error', message: data.error ?? 'Impossible de créer le parcours.' });
        return;
      }

      setFeedback({
        tone: 'success',
        message: publish ? 'Parcours publié avec succès.' : 'Brouillon enregistré avec succès.',
      });
      if (!initial) {
        setForm({ title: '', description: '', level: 'BEGINNER' });
        setSteps([emptyStep()]);
        setPublish(false);
      }
      router.refresh();
    } catch {
      setFeedback({ tone: 'error', message: 'Erreur réseau.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      className="card"
      style={{ padding: 28, display: 'grid', gap: 4 }}
    >
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Créer un parcours</h2>
      <Field label="Titre du parcours">
        <input
          className="input"
          value={form.title}
          onChange={(event) => setField('title', event.target.value)}
          placeholder="Ex. : Découvrir le monde professionnel"
          required
        />
      </Field>
      <Field label="Description">
        <textarea
          className="input"
          style={{ minHeight: 110, padding: '12px 16px', resize: 'vertical' }}
          value={form.description}
          onChange={(event) => setField('description', event.target.value)}
          placeholder="Présentez l’objectif et le public du parcours"
          required
        />
      </Field>
      <Field label="Niveau">
        <select
          className="input"
          value={form.level}
          onChange={(event) => setField('level', event.target.value)}
        >
          <option value="BEGINNER">Débutant</option>
          <option value="INTERMEDIATE">Intermédiaire</option>
          <option value="ADVANCED">Avancé</option>
        </select>
      </Field>

      <div style={{ display: 'grid', gap: 16, marginTop: 12 }}>
        {steps.map((step, index) => (
          <div
            key={index}
            style={{
              border: '1px solid var(--color-border)',
              borderRadius: 12,
              padding: 20,
              display: 'grid',
              gap: 4,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Étape {index + 1}</h3>
              {steps.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  style={{ padding: '6px 10px' }}
                  onClick={() => setSteps((current) => current.filter((_, position) => position !== index))}
                >
                  Retirer
                </Button>
              )}
            </div>
            <Field label="Type d’étape">
              <select
                className="input"
                value={step.type}
                onChange={(event) => setStep(index, 'type', event.target.value)}
              >
                {stepTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Titre de l’étape">
              <input
                className="input"
                value={step.title}
                onChange={(event) => setStep(index, 'title', event.target.value)}
                required
              />
            </Field>
            <Field label="Contenu de l’étape">
              <textarea
                className="input"
                style={{ minHeight: 100, padding: '12px 16px', resize: 'vertical' }}
                value={step.content}
                onChange={(event) => setStep(index, 'content', event.target.value)}
                required
              />
            </Field>
            <Field label="Activité associée (facultatif)">
              <select
                className="input"
                value={step.activityId}
                onChange={(event) => setStep(index, 'activityId', event.target.value)}
              >
                <option value="">Aucune activité</option>
                {activities.map((activity) => (
                  <option key={activity.id} value={activity.id}>
                    {activity.title}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={steps.length >= 20}
          onClick={() => setSteps((current) => [...current, emptyStep()])}
        >
          Ajouter une étape
        </Button>
      </div>

      <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 20, fontWeight: 600 }}>
        <input
          type="checkbox"
          checked={publish}
          onChange={(event) => setPublish(event.target.checked)}
        />
        Publier immédiatement
      </label>

      {feedback && <FormFeedback tone={feedback.tone}>{feedback.message}</FormFeedback>}

      <div style={{ marginTop: 20 }}>
        <Button type="submit" disabled={loading}>
          {loading ? 'Enregistrement…' : 'Enregistrer le parcours'}
        </Button>
      </div>
    </form>
  );
}
