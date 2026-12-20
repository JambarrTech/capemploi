'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Badge, Button, FormFeedback, Pill } from '@/components/ui';
import { routes } from '@/lib/routes';

type EvaluationQuestion = {
  id: string;
  statement: string;
  options: string[];
};

type EvaluationCorrection = {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
};

type EvaluationResult = {
  attempt: {
    id: string;
    score: number;
    passed: boolean;
    createdAt: string;
  };
  result: {
    score: number;
    passed: boolean;
    passingScore: number;
    correctCount: number;
    total: number;
    corrections: EvaluationCorrection[];
  };
  certificate: {
    id: string;
    code: string;
    score: number;
    skills: string[];
    issuedAt: string;
    status: 'VALID' | 'REVOKED';
  } | null;
  attemptsRemaining: number;
};

export function PathwayEvaluationForm({
  pathwayId,
  questions,
  passingScore,
  attemptsRemaining,
}: {
  pathwayId: string;
  questions: EvaluationQuestion[];
  passingScore: number;
  attemptsRemaining: number;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState(attemptsRemaining);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const questionsById = useMemo(
    () => new Map(questions.map((question) => [question.id, question])),
    [questions],
  );
  const allAnswered = questions.every((question) => answers[question.id] !== undefined);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!allAnswered) {
      setError('Répondez à toutes les questions avant de valider.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/pathways/${pathwayId}/evaluation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: questions.map((question) => ({
            questionId: question.id,
            selectedIndex: answers[question.id],
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<EvaluationResult> & {
        error?: string;
        issues?: Array<{ message?: string }>;
      };
      if (!res.ok) {
        setError(data.issues?.[0]?.message ?? data.error ?? 'Impossible d’envoyer vos réponses.');
        return;
      }
      setResult(data as EvaluationResult);
      setAttemptsLeft(data.attemptsRemaining ?? 0);
    } catch {
      setError('Erreur réseau. Vérifiez votre connexion puis réessayez.');
    } finally {
      setLoading(false);
    }
  }

  function retry() {
    setResult(null);
    setAnswers({});
    setError(null);
  }

  if (result) {
    const { result: grading, certificate } = result;
    const passed = grading.passed;

    return (
      <div style={{ marginTop: 24 }}>
        <FormFeedback tone={passed ? 'success' : 'error'} style={{ marginTop: 0 }}>
          {passed
            ? `Félicitations ! Vous avez obtenu ${grading.score} % (${grading.correctCount}/${grading.total} bonnes réponses). Le seuil de réussite était de ${grading.passingScore} %.`
            : `Score obtenu : ${grading.score} % (${grading.correctCount}/${grading.total} bonnes réponses). Il faut au moins ${grading.passingScore} % pour obtenir le certificat.`}
        </FormFeedback>

        {passed && certificate && (
          <div
            className="card"
            style={{
              marginTop: 16,
              padding: 24,
              borderColor: 'var(--color-primary)',
            }}
          >
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>Votre certificat est prêt</h2>
            <p className="text-muted" style={{ marginTop: 6 }}>
              Il a été généré automatiquement et enregistré dans votre espace candidat.
            </p>
            <p style={{ marginTop: 12 }}>
              <strong>Code de vérification :</strong> {certificate.code}
            </p>
            {certificate.skills.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                {certificate.skills.map((skill) => (
                  <Pill key={skill}>{skill}</Pill>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
              <a className="btn" href={`/api/certificates/${certificate.id}/pdf`} style={{ textDecoration: 'none' }}>
                Télécharger le certificat PDF
              </a>
              <Link
                href={routes.verification(certificate.code)}
                className="btn btn--outline"
                style={{ textDecoration: 'none' }}
              >
                Page de vérification
              </Link>
              <Link
                href={routes.candidate.certificates}
                className="btn btn--outline"
                style={{ textDecoration: 'none' }}
              >
                Voir mes certificats
              </Link>
            </div>
          </div>
        )}

        {!passed && (
          <p className="text-muted" style={{ marginTop: 12, fontSize: 14 }}>
            {attemptsLeft > 0
              ? `Il vous reste ${attemptsLeft} tentative${attemptsLeft > 1 ? 's' : ''} aujourd’hui pour ce parcours.`
              : 'Vous avez utilisé vos 3 tentatives du jour. Vous pourrez réessayer demain (minuit UTC).'}
          </p>
        )}

        <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 32 }}>Correction détaillée</h2>
        <ol
          style={{
            listStyle: 'none',
            margin: '14px 0 0',
            padding: 0,
            display: 'grid',
            gap: 12,
          }}
        >
          {grading.corrections.map((correction, index) => {
            const question = questionsById.get(correction.questionId);
            const selected =
              correction.selectedIndex !== null && question
                ? question.options[correction.selectedIndex]
                : 'Aucune réponse';
            const correct = question?.options[correction.correctIndex] ?? '';
            return (
              <li key={correction.questionId} className="card" style={{ padding: 18 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                    Question {index + 1}
                  </span>
                  <Badge tone={correction.isCorrect ? 'solid' : 'dark'}>
                    {correction.isCorrect ? 'Bonne réponse' : 'Réponse incorrecte'}
                  </Badge>
                </div>
                <p style={{ fontWeight: 600, marginTop: 8 }}>{question?.statement}</p>
                <p style={{ marginTop: 8, fontSize: 14 }}>
                  <strong>Votre réponse :</strong> {selected}
                </p>
                {!correction.isCorrect && (
                  <p style={{ marginTop: 4, fontSize: 14 }}>
                    <strong>Bonne réponse :</strong> {correct}
                  </p>
                )}
                <p className="text-muted" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
                  <strong>Explication :</strong> {correction.explanation}
                </p>
              </li>
            );
          })}
        </ol>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
          {!passed && attemptsLeft > 0 && (
            <Button type="button" onClick={retry}>
              Repasser l’évaluation
            </Button>
          )}
          {!passed && (
            <Button href={routes.formationDetail(pathwayId)} variant="outline">
              Retour au parcours
            </Button>
          )}
          {!passed && attemptsLeft <= 0 && (
            <Button href={routes.candidate.pathways} variant="outline">
              Mes parcours
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} style={{ marginTop: 24 }}>
      <div
        className="card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>
          <strong>Seuil de réussite :</strong> {passingScore} %
        </span>
        <span>
          <strong>Questions :</strong> {questions.length}
        </span>
        <span>
          <strong>Tentatives restantes aujourd’hui :</strong> {attemptsLeft}
        </span>
      </div>

      <p className="text-muted" style={{ marginTop: 14, fontSize: 14 }}>
        Lisez chaque question et sélectionnez une seule réponse. Les bonnes réponses et leurs
        explications ne s’affichent qu’après l’envoi de votre copie.
      </p>

      {questions.map((question, index) => (
        <fieldset
          key={question.id}
          style={{
            margin: '16px 0 0',
            padding: 20,
            border: '1px solid var(--color-border)',
            borderRadius: 12,
          }}
        >
          <legend style={{ fontWeight: 700, padding: '0 6px' }}>
            Question {index + 1}
          </legend>
          <p style={{ fontWeight: 600, lineHeight: 1.6 }}>{question.statement}</p>
          <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
            {question.options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  padding: '10px 12px',
                  border: '1px solid var(--color-border)',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={optionIndex}
                  checked={answers[question.id] === optionIndex}
                  onChange={() =>
                    setAnswers((previous) => ({ ...previous, [question.id]: optionIndex }))
                  }
                  style={{ marginTop: 4 }}
                />
                <span>
                  <strong>{String.fromCharCode(65 + optionIndex)}.</strong> {option}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {error && <FormFeedback tone="error">{error}</FormFeedback>}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 20 }}>
        <Button type="submit" disabled={loading}>
          {loading ? 'Envoi de vos réponses…' : 'Valider mes réponses'}
        </Button>
        <span className="text-muted" style={{ fontSize: 14 }}>
          {allAnswered
            ? 'Toutes les questions ont une réponse.'
            : 'Répondez à toutes les questions pour valider.'}
        </span>
      </div>
    </form>
  );
}
