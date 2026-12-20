'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, FormFeedback } from '@/components/ui';

export function PathwayEvaluationSettingsForm({
  pathwayId,
  status,
  passingScore,
  skills,
}: {
  pathwayId: string;
  status: 'DRAFT' | 'PUBLISHED' | 'HIDDEN';
  passingScore: number;
  skills: string[];
}) {
  const router = useRouter();
  const [score, setScore] = useState(String(passingScore));
  const [skillsText, setSkillsText] = useState(skills.join(', '));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const parsedScore = Number(score);
    if (!Number.isInteger(parsedScore) || parsedScore < 0 || parsedScore > 100) {
      setError('Le score de passage doit être un entier compris entre 0 et 100.');
      return;
    }

    const parsedSkills = skillsText
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);

    setLoading(true);
    try {
      const res = await fetch(`/api/pathways/${pathwayId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          passingScore: parsedScore,
          skills: parsedSkills,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        issues?: Array<{ message?: string }>;
      };
      if (!res.ok) {
        setError(
          data.issues?.[0]?.message ?? data.error ?? 'Impossible d’enregistrer les réglages.',
        );
        return;
      }
      setSuccess(true);
      router.refresh();
    } catch {
      setError('Erreur réseau. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="card"
      style={{ marginTop: 24, padding: 24 }}
    >
      <h2 style={{ fontSize: 22, fontWeight: 700 }}>Réglages de l’évaluation</h2>
      <p className="text-muted" style={{ marginTop: 6, fontSize: 14 }}>
        Le score de passage par défaut est de 80 %. Les compétences configurées apparaissent sur le
        certificat ; si elles sont vides, les titres des étapes sont utilisés.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 14,
          marginTop: 12,
        }}
      >
        <Field label="Score de passage (%)">
          <input
            className="input"
            type="number"
            min={0}
            max={100}
            step={1}
            value={score}
            onChange={(event) => setScore(event.target.value)}
            required
          />
        </Field>
        <Field label="Compétences certifiées (séparées par des virgules)">
          <input
            className="input"
            type="text"
            value={skillsText}
            onChange={(event) => setSkillsText(event.target.value)}
            placeholder="Communication, Travail en équipe, Rédaction de CV"
          />
        </Field>
      </div>

      {error && <FormFeedback tone="error">{error}</FormFeedback>}
      {success && <FormFeedback tone="success">Réglages enregistrés.</FormFeedback>}

      <div style={{ marginTop: 14 }}>
        <Button type="submit" variant="outline" disabled={loading}>
          {loading ? 'Enregistrement…' : 'Enregistrer les réglages'}
        </Button>
      </div>
    </form>
  );
}
