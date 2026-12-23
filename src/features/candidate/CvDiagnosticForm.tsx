'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { routes } from '@/lib/routes';
import { formatDateLong } from '@/lib/format';
import type { CvDiagnosticResult } from '@/lib/validation/schemas';
import { Button, Field, FormFeedback } from '@/components/ui';

export interface CvDiagnosticScores {
  structure: number;
  clarity: number;
  relevance: number;
  keywords: number;
  writing: number;
  potential: number;
}

export interface CvDiagnosticHistoryItem {
  id: string;
  targetJob: string;
  overallScore: number;
  scores: CvDiagnosticScores;
  createdAt: string;
  result: CvDiagnosticResult | null;
}

const CRITERIA: Array<{ key: keyof CvDiagnosticScores; label: string }> = [
  { key: 'structure', label: 'Structure et lisibilité' },
  { key: 'clarity', label: 'Clarté des informations' },
  { key: 'relevance', label: 'Pertinence pour le métier visé' },
  { key: 'keywords', label: 'Mots-clés attendus' },
  { key: 'writing', label: 'Qualité de la rédaction' },
  { key: 'potential', label: 'Mise en valeur du profil sans expérience' },
];

const MAX_PDF_BYTES = 5 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

function deltaLabel(delta: number): string {
  if (delta > 0) return `+${delta} pts`;
  return `${delta} pts`;
}

function deltaStyle(delta: number): CSSProperties {
  const positive = delta > 0;
  const negative = delta < 0;
  return {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 700,
    whiteSpace: 'nowrap',
    background: positive ? 'var(--color-primary-soft)' : negative ? 'var(--color-surface)' : 'var(--color-hover)',
    color: positive ? 'var(--color-ink-soft)' : negative ? 'var(--color-ink)' : 'var(--color-muted)',
  };
}

function scoreColor(score: number): string {
  if (score >= 75) return 'var(--color-ink-soft)';
  if (score >= 50) return 'var(--color-primary)';
  return 'var(--color-ink)';
}

function ListCard({
  title,
  items,
  accent,
}: {
  title: string;
  items: string[];
  accent: string;
}) {
  return (
    <div
      style={{
        border: '1px solid var(--color-border)',
        borderRadius: 10,
        padding: 18,
        background: 'var(--color-white)',
      }}
    >
      <h3 style={{ fontSize: 16, fontWeight: 700, color: accent }}>{title}</h3>
      <ul
        style={{
          margin: '10px 0 0',
          paddingLeft: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          fontSize: 14,
          lineHeight: 1.5,
        }}
      >
        {items.map((item, index) => (
          <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function DiagnosticResult({
  result,
  previous,
}: {
  result: CvDiagnosticResult;
  previous?: CvDiagnosticHistoryItem;
}) {
  const globalDelta = previous ? result.globalScore - previous.overallScore : null;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <p className="text-muted" style={{ fontSize: 14, fontWeight: 600 }}>
            Note globale
          </p>
          <p
            style={{
              marginTop: 4,
              fontSize: 'clamp(44px, 8vw, 64px)',
              fontWeight: 800,
              lineHeight: 1,
            }}
          >
            {result.globalScore}
            <span style={{ fontSize: 20, fontWeight: 600 }}> /100</span>
          </p>
        </div>
        {globalDelta !== null && (
          <span style={deltaStyle(globalDelta)}>
            {globalDelta === 0 ? 'Score stable' : `Évolution : ${deltaLabel(globalDelta)}`}
          </span>
        )}
      </div>

      <ul
        style={{
          listStyle: 'none',
          margin: '28px 0 0',
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {CRITERIA.map(({ key, label }) => {
          const criterion = result.criteria[key];
          const previousScore = previous?.scores[key];
          const delta = previousScore === undefined ? null : criterion.score - previousScore;
          return (
            <li key={key}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 12,
                }}
              >
                <strong style={{ fontSize: 15 }}>{label}</strong>
                <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {criterion.score}/100
                  {delta !== null && delta !== 0 && (
                    <span style={{ marginLeft: 8, ...deltaStyle(delta) }}>{deltaLabel(delta)}</span>
                  )}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={criterion.score}
                style={{
                  height: 8,
                  marginTop: 8,
                  borderRadius: 999,
                  background: 'var(--color-border)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${criterion.score}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: scoreColor(criterion.score),
                  }}
                />
              </div>
              <p className="text-muted" style={{ marginTop: 6, fontSize: 14, lineHeight: 1.5 }}>
                {criterion.comment}
              </p>
            </li>
          );
        })}
      </ul>

      <div
        style={{
          marginTop: 28,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: 16,
        }}
      >
        <ListCard title="Points forts" items={result.strengths} accent="var(--color-ink-soft)" />
        <ListCard title="Points à améliorer" items={result.improvements} accent="var(--color-ink)" />
        <ListCard title="Conseils précis" items={result.advice} accent="var(--color-primary-ink)" />
      </div>

      {result.recommendedPathways.length > 0 && (
        <div
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: 10,
            background: 'var(--color-primary-soft)',
            border: '1px solid var(--color-primary-border)',
          }}
        >
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>
            Parcours de formation pré-emploi recommandés
          </h3>
          <ul
            style={{
              listStyle: 'none',
              margin: '12px 0 0',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {result.recommendedPathways.map((pathway) => (
              <li key={pathway.pathwayId}>
                <Link
                  href={routes.formationDetail(pathway.pathwayId)}
                  style={{
                    fontWeight: 700,
                    color: 'var(--color-primary-ink)',
                    textDecoration: 'underline',
                  }}
                >
                  {pathway.title}
                </Link>
                <p className="text-muted" style={{ marginTop: 4, fontSize: 14, lineHeight: 1.5 }}>
                  {pathway.reason}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function CvDiagnosticForm({ history: initialHistory }: { history: CvDiagnosticHistoryItem[] }) {
  const [mode, setMode] = useState<'text' | 'pdf'>('text');
  const [targetJob, setTargetJob] = useState('');
  const [cvText, setCvText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState(initialHistory);
  const [activeId, setActiveId] = useState<string | null>(initialHistory[0]?.id ?? null);

  const activeIndex = history.findIndex((item) => item.id === activeId);
  const active = activeIndex >= 0 ? history[activeIndex] : null;
  const previous = activeIndex >= 0 ? history[activeIndex + 1] : undefined;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const job = targetJob.trim();
    if (job.length < 2) {
      setError('Indiquez le métier visé.');
      return;
    }

    if (mode === 'text') {
      const text = cvText.trim();
      if (text.length < 200) {
        setError('Le texte du CV est trop court (200 caractères minimum).');
        return;
      }
      if (text.length > 20000) {
        setError('Le texte du CV ne peut pas dépasser 20 000 caractères.');
        return;
      }
    } else if (!file) {
      setError('Choisissez un fichier PDF.');
      return;
    } else if (file.size > MAX_PDF_BYTES) {
      setError('Le PDF dépasse la taille maximale autorisée (5 Mo).');
      return;
    }

    setLoading(true);
    try {
      let response: Response;
      if (mode === 'pdf' && file) {
        const formData = new FormData();
        formData.append('targetJob', job);
        formData.append('file', file);
        response = await fetch('/api/cv-diagnostic', { method: 'POST', body: formData });
      } else {
        response = await fetch('/api/cv-diagnostic', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetJob: job, cvText: cvText.trim() }),
        });
      }

      const data = (await response.json().catch(() => ({}))) as {
        diagnostic?: CvDiagnosticHistoryItem;
        error?: string;
        issues?: Array<{ message?: string }>;
      };

      if (!response.ok || !data.diagnostic) {
        setError(
          data.issues?.[0]?.message ??
            data.error ??
            "L'analyse n'a pas pu aboutir. Réessayez dans quelques instants.",
        );
        return;
      }

      const diagnostic = data.diagnostic;
      setHistory((items) => [diagnostic, ...items].slice(0, 10));
      setActiveId(diagnostic.id);
      if (mode === 'pdf') {
        setFile(null);
        setFileInputKey((key) => key + 1);
      }
    } catch {
      setError('Erreur réseau. Vérifiez votre connexion et réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form
        onSubmit={onSubmit}
        style={{
          marginTop: 24,
          border: '1px solid var(--color-border)',
          borderRadius: 12,
          padding: 'clamp(20px, 4vw, 28px)',
          boxSizing: 'border-box',
        }}
      >
        <div role="group" aria-label="Source du CV" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            type="button"
            size="sm"
            variant={mode === 'text' ? 'solid' : 'outline'}
            aria-pressed={mode === 'text'}
            onClick={() => setMode('text')}
          >
            Coller le texte
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'pdf' ? 'solid' : 'outline'}
            aria-pressed={mode === 'pdf'}
            onClick={() => setMode('pdf')}
          >
            Téléverser un PDF
          </Button>
        </div>

        <Field label="Métier visé" style={{ marginTop: 20 }}>
          <input
            className="input"
            type="text"
            value={targetJob}
            onChange={(event) => setTargetJob(event.target.value)}
            maxLength={120}
            placeholder="Ex. Développeur web junior, Aide-comptable, Chargée de clientèle"
            required
          />
        </Field>

        {mode === 'text' ? (
          <>
            <Field label="Texte de votre CV">
              <textarea
                className="input"
                value={cvText}
                onChange={(event) => setCvText(event.target.value)}
                maxLength={20000}
                style={{ minHeight: 260, padding: '12px 16px', resize: 'vertical' }}
                placeholder="Copiez-collez ici le contenu de votre CV (200 caractères minimum)."
                required
              />
            </Field>
            <p className="text-muted" style={{ marginTop: 6, fontSize: 13 }}>
              {cvText.length} / 20 000 caractères
            </p>
          </>
        ) : (
          <>
            <Field label="Fichier PDF de votre CV">
              <input
                key={fileInputKey}
                className="input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </Field>
            <p className="text-muted" style={{ marginTop: 6, fontSize: 13, lineHeight: 1.5 }}>
              PDF contenant du texte, 5 Mo maximum. Les CV scannés (images) ne peuvent pas être lus :
              copiez-collez alors leur texte.
            </p>
            {file && (
              <p style={{ marginTop: 8, fontSize: 14 }}>
                Fichier sélectionné : <strong>{file.name}</strong> ({formatFileSize(file.size)})
              </p>
            )}
          </>
        )}

        {error && <FormFeedback tone="error">{error}</FormFeedback>}

        <div
          style={{
            marginTop: 24,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <Button type="submit" disabled={loading}>
            {loading ? 'Analyse en cours…' : 'Analyser mon CV'}
          </Button>
          <span className="text-muted" style={{ fontSize: 13 }}>
            5 analyses maximum par jour.
          </span>
        </div>
      </form>

      {active && (
        <section
          aria-live="polite"
          style={{
            marginTop: 32,
            border: '1px solid var(--color-border)',
            borderRadius: 12,
            padding: 'clamp(20px, 4vw, 28px)',
            boxSizing: 'border-box',
          }}
        >
          <h2 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 800 }}>
            Résultat du diagnostic
          </h2>
          <p className="text-muted" style={{ marginTop: 4, fontSize: 14 }}>
            {formatDateLong(active.createdAt)} · Métier visé : {active.targetJob}
          </p>
          {active.result ? (
            <div style={{ marginTop: 20 }}>
              <DiagnosticResult result={active.result} previous={previous} />
            </div>
          ) : (
            <p className="text-muted" style={{ marginTop: 16 }}>
              Le détail de ce diagnostic n&apos;est pas disponible.
            </p>
          )}
        </section>
      )}

      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 800 }}>Historique</h2>
        <p className="text-muted" style={{ marginTop: 4, fontSize: 14 }}>
          Vos 10 derniers diagnostics, du plus récent au plus ancien. Sélectionnez-en un pour
          comparer les notes.
        </p>
        {history.length === 0 ? (
          <p className="text-muted" style={{ marginTop: 16 }}>
            Votre premier diagnostic apparaîtra ici.
          </p>
        ) : (
          <ul
            style={{
              listStyle: 'none',
              margin: '16px 0 0',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {history.map((item, index) => {
              const previousItem = history[index + 1];
              const delta = previousItem ? item.overallScore - previousItem.overallScore : null;
              const isActive = item.id === activeId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveId(item.id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      cursor: 'pointer',
                      font: 'inherit',
                      color: 'inherit',
                      padding: '14px 16px',
                      borderRadius: 10,
                      border: isActive
                        ? '2px solid var(--color-primary)'
                        : '1px solid var(--color-border)',
                      background: isActive ? 'var(--color-primary-soft)' : 'var(--color-white)',
                    }}
                  >
                    <span
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <span>
                        <strong style={{ display: 'block', fontSize: 15 }}>{item.targetJob}</strong>
                        <span className="text-muted" style={{ fontSize: 13 }}>
                          {formatDateLong(item.createdAt)}
                        </span>
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {delta !== null && delta !== 0 && (
                          <span style={deltaStyle(delta)}>{deltaLabel(delta)}</span>
                        )}
                        <span style={{ fontSize: 22, fontWeight: 800 }}>
                          {item.overallScore}
                          <span style={{ fontSize: 13, fontWeight: 500 }}> /100</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
