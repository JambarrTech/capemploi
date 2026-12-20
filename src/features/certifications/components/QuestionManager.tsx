'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, FormFeedback } from '@/components/ui';

export type QuestionFormValue = {
  statement: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

const EMPTY_OPTIONS = ['', '', '', ''];

export function QuestionManager({
  pathwayId,
  initialQuestions,
}: {
  pathwayId: string;
  initialQuestions: Array<QuestionFormValue & { id: string }>;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statement, setStatement] = useState('');
  const [options, setOptions] = useState<string[]>(EMPTY_OPTIONS);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setStatement('');
    setOptions(EMPTY_OPTIONS);
    setCorrectIndex(0);
    setExplanation('');
  }

  function startEdit(question: QuestionFormValue & { id: string }) {
    setEditingId(question.id);
    setStatement(question.statement);
    setOptions(question.options.length === 4 ? [...question.options] : EMPTY_OPTIONS);
    setCorrectIndex(question.correctIndex);
    setExplanation(question.explanation);
    setError(null);
    setSuccess(null);
  }

  function setOption(index: number, value: string) {
    setOptions((previous) => previous.map((option, i) => (i === index ? value : option)));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch(
        editingId
          ? `/api/pathways/${pathwayId}/questions/${editingId}`
          : `/api/pathways/${pathwayId}/questions`,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            statement,
            options,
            correctIndex,
            explanation,
          }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        issues?: Array<{ message?: string }>;
      };
      if (!res.ok) {
        setError(
          data.issues?.[0]?.message ?? data.error ?? 'Impossible d’enregistrer cette question.',
        );
        return;
      }
      setSuccess(editingId ? 'Question mise à jour.' : 'Question ajoutée.');
      resetForm();
      router.refresh();
    } catch {
      setError('Erreur réseau. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Supprimer cette question ? Cette action est définitive.')) return;
    setError(null);
    setSuccess(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/pathways/${pathwayId}/questions/${id}`, {
        method: 'DELETE',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Impossible de supprimer cette question.');
        return;
      }
      if (editingId === id) resetForm();
      setSuccess('Question supprimée.');
      router.refresh();
    } catch {
      setError('Erreur réseau. Réessayez.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div style={{ marginTop: 28 }}>
      <form
        onSubmit={onSubmit}
        className="card"
        style={{ padding: 24, borderColor: editingId ? 'var(--color-primary)' : undefined }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>
          {editingId ? 'Modifier la question' : 'Ajouter une question'}
        </h2>
        <p className="text-muted" style={{ marginTop: 6, fontSize: 14 }}>
          Quatre options sont requises. Indiquez la bonne réponse et une explication affichée au
          candidat après la correction.
        </p>

        <div style={{ marginTop: 16 }}>
          <Field label="Énoncé">
            <textarea
              className="input"
              style={{ minHeight: 90, padding: '12px 16px', resize: 'vertical' }}
              value={statement}
              onChange={(event) => setStatement(event.target.value)}
              minLength={5}
              maxLength={2000}
              required
              placeholder="Ex. Que devez-vous faire en arrivant à un entretien ?"
            />
          </Field>

          <div
            className="grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 12,
              marginTop: 4,
            }}
          >
            {options.map((option, index) => (
              <Field key={index} label={`Option ${String.fromCharCode(65 + index)}`}>
                <input
                  className="input"
                  type="text"
                  value={option}
                  onChange={(event) => setOption(index, event.target.value)}
                  maxLength={500}
                  required
                  placeholder={`Réponse ${String.fromCharCode(65 + index)}`}
                />
              </Field>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <Field label="Bonne réponse">
              <select
                className="input"
                value={correctIndex}
                onChange={(event) => setCorrectIndex(Number(event.target.value))}
              >
                {options.map((_, index) => (
                  <option key={index} value={index}>
                    Option {String.fromCharCode(65 + index)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Explication de la bonne réponse">
              <textarea
                className="input"
                style={{ minHeight: 76, padding: '10px 16px', resize: 'vertical' }}
                value={explanation}
                onChange={(event) => setExplanation(event.target.value)}
                minLength={5}
                maxLength={2000}
                required
                placeholder="Pourquoi cette réponse est-elle correcte ?"
              />
            </Field>
          </div>
        </div>

        {error && <FormFeedback tone="error">{error}</FormFeedback>}
        {success && <FormFeedback tone="success">{success}</FormFeedback>}

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
          <Button type="submit" disabled={loading}>
            {loading
              ? 'Enregistrement…'
              : editingId
                ? 'Enregistrer les modifications'
                : 'Ajouter la question'}
          </Button>
          {editingId && (
            <Button type="button" variant="outline" onClick={resetForm} disabled={loading}>
              Annuler la modification
            </Button>
          )}
        </div>
      </form>

      <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 32 }}>
        Questions du parcours ({initialQuestions.length})
      </h2>
      <p className="text-muted" style={{ marginTop: 6, fontSize: 14 }}>
        Les candidats ne voient jamais les bonnes réponses ni les explications avant d’avoir
        envoyé leur copie.
      </p>

      {initialQuestions.length === 0 ? (
        <div className="card" style={{ marginTop: 14, padding: 24, color: 'var(--color-muted)' }}>
          Aucune question pour le moment. Ajoutez-en au moins une pour ouvrir l’évaluation.
        </div>
      ) : (
        <ol
          style={{
            listStyle: 'none',
            margin: '14px 0 0',
            padding: 0,
            display: 'grid',
            gap: 14,
          }}
        >
          {initialQuestions.map((question, index) => (
            <li key={question.id} className="card" style={{ padding: 20 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 320px' }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                    Question {index + 1}
                  </p>
                  <p style={{ fontWeight: 700, marginTop: 4, lineHeight: 1.6 }}>
                    {question.statement}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(question)}
                    disabled={deletingId === question.id}
                    style={{ padding: '8px 12px' }}
                  >
                    Modifier
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void remove(question.id)}
                    disabled={deletingId === question.id}
                    style={{ padding: '8px 12px' }}
                  >
                    {deletingId === question.id ? 'Suppression…' : 'Supprimer'}
                  </Button>
                </div>
              </div>

              <ul
                style={{
                  listStyle: 'none',
                  margin: '12px 0 0',
                  padding: 0,
                  display: 'grid',
                  gap: 6,
                }}
              >
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.correctIndex;
                  return (
                    <li
                      key={optionIndex}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 6,
                        fontSize: 14,
                        lineHeight: 1.5,
                        fontWeight: isCorrect ? 700 : 400,
                        background: isCorrect ? 'var(--color-primary-soft)' : 'transparent',
                        border: `1px solid ${isCorrect ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      }}
                    >
                      {String.fromCharCode(65 + optionIndex)}. {option}
                      {isCorrect ? ' — bonne réponse' : ''}
                    </li>
                  );
                })}
              </ul>

              <p className="text-muted" style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6 }}>
                <strong>Explication :</strong> {question.explanation}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
