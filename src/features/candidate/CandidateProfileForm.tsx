'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { routes } from '@/lib/routes';
import { Button, Field, PageContainer } from '@/components/ui';
import { FormFeedback } from '@/components/ui/FormFeedback';

export interface ProfileInitial {
  name: string;
  phone: string;
  city: string;
  headline: string;
  bio: string;
  skills: string;
  cvUrl: string;
  schoolName: string;
  studyLevel: string;
  studyField: string;
  graduationYear: string;
  degreeName: string;
  availability: string;
  interests: string;
  aiConsent: boolean;
}

export function CandidateProfileForm({ initial }: { initial: ProfileInitial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  function set<K extends keyof ProfileInitial>(key: K, value: ProfileInitial[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOk(false);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone || null,
          city: form.city || null,
          headline: form.headline || null,
          bio: form.bio || null,
          skills: form.skills,
          cvUrl: form.cvUrl || null,
          schoolName: form.schoolName || null,
          studyLevel: form.studyLevel || null,
          studyField: form.studyField || null,
          graduationYear: form.graduationYear || null,
          degreeName: form.degreeName || null,
          availability: form.availability || null,
          interests: form.interests,
          aiConsent: form.aiConsent,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Impossible d’enregistrer le profil.');
        return;
      }
      setOk(true);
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
          href={routes.candidate.dashboard}
          className="text-muted"
          style={{ fontWeight: 500, textDecoration: 'underline' }}
        >
          Retour
        </Link>
        <div style={{ marginTop: 20 }}>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800 }}>Mon profil</h1>
          <p className="text-muted" style={{ marginTop: 8, fontSize: 18 }}>
            Un profil complet est plus visible des recruteurs.
          </p>
        </div>
        <form
          onSubmit={onSubmit}
          style={{
            marginTop: 24,
            border: '1px solid var(--color-border)',
            borderRadius: 12,
            padding: 'clamp(20px, 5vw, 32px)',
            boxSizing: 'border-box',
          }}
        >
          <Field label="Nom complet">
            <input
              className="input"
              type="text"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              required
            />
          </Field>
          <Field label="Téléphone">
            <input
              className="input"
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
            />
          </Field>
          <Field label="Ville">
            <input
              className="input"
              type="text"
              value={form.city}
              onChange={(e) => set('city', e.target.value)}
            />
          </Field>
          <Field label="Établissement (facultatif)">
            <input
              className="input"
              type="text"
              value={form.schoolName}
              onChange={(e) => set('schoolName', e.target.value)}
              placeholder="Ex. Université Cheikh Anta Diop"
            />
          </Field>
          <Field label="Niveau d'études (facultatif)">
            <input
              className="input"
              type="text"
              value={form.studyLevel}
              onChange={(e) => set('studyLevel', e.target.value)}
              placeholder="Ex. Licence 2, Terminale, BTS 1"
            />
          </Field>
          <Field label="Filière / domaine (facultatif)">
            <input
              className="input"
              type="text"
              value={form.studyField}
              onChange={(e) => set('studyField', e.target.value)}
              placeholder="Ex. Informatique, Gestion, Électronique"
            />
          </Field>
          <Field label="Année de fin d'études prévue (facultatif)">
            <input
              className="input"
              type="number"
              min="2000"
              max="2100"
              inputMode="numeric"
              value={form.graduationYear}
              onChange={(e) => set('graduationYear', e.target.value)}
              placeholder="Ex. 2027"
            />
          </Field>
          <Field label="Diplôme préparé (facultatif)">
            <input
              className="input"
              type="text"
              value={form.degreeName}
              onChange={(e) => set('degreeName', e.target.value)}
              placeholder="Ex. Licence en informatique"
            />
          </Field>
          <Field label="Disponibilités (facultatif)">
            <input
              className="input"
              type="text"
              value={form.availability}
              onChange={(e) => set('availability', e.target.value)}
              placeholder="Ex. Après les cours, week-end, juillet-août"
            />
          </Field>
          <Field label="Centres d'intérêt (facultatif, séparés par des virgules)">
            <input
              className="input"
              type="text"
              value={form.interests}
              onChange={(e) => set('interests', e.target.value)}
              placeholder="Ex. Design, entrepreneuriat, environnement"
            />
          </Field>
          <Field label="Titre / Formation">
            <input
              className="input"
              type="text"
              value={form.headline}
              onChange={(e) => set('headline', e.target.value)}
              placeholder="Ex. Développeuse web junior"
            />
          </Field>
          <Field label="À propos de moi">
            <textarea
              className="input"
              style={{ height: 140, padding: '12px 16px', resize: 'vertical' }}
              value={form.bio}
              onChange={(e) => set('bio', e.target.value)}
            />
          </Field>
          <Field label="Compétences (séparées par des virgules)">
            <input
              className="input"
              type="text"
              value={form.skills}
              onChange={(e) => set('skills', e.target.value)}
              placeholder="React, JavaScript, Communication"
            />
          </Field>
          <Field label="Lien CV (URL)">
            <input
              className="input"
              type="url"
              value={form.cvUrl}
              onChange={(e) => set('cvUrl', e.target.value)}
              placeholder="https://..."
            />
          </Field>
          <label className="profile-consent">
            <input
              type="checkbox"
              checked={form.aiConsent}
              onChange={(e) => set('aiConsent', e.target.checked)}
            />
            <span>
              J'accepte que mes informations de profil utiles à l'orientation soient utilisées pour
              personnaliser mes conseils IA. Je peux retirer cet accord à tout moment.
            </span>
          </label>

          {error && <FormFeedback tone="error">{error}</FormFeedback>}
          {ok && <FormFeedback tone="success">Profil enregistré.</FormFeedback>}

          <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Button type="submit" disabled={loading}>
              {loading ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
            <Button href={routes.candidate.dashboard} variant="outline">
              Annuler
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
