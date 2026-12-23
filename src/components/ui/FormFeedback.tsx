import type { CSSProperties, ReactNode } from 'react';

/** Message de retour de formulaire (erreur ou confirmation). */
export function FormFeedback({
  tone,
  children,
  style,
}: {
  tone: 'error' | 'success';
  children: ReactNode;
  style?: CSSProperties;
}) {
  const error = tone === 'error';
  return (
    <p
      role={error ? 'alert' : 'status'}
      className="form-feedback-animate"
      style={{
        marginTop: 16,
        padding: '10px 12px',
        borderRadius: 8,
        fontSize: 14,
        lineHeight: 1.5,
        background: error ? 'var(--color-surface)' : 'var(--color-primary-soft)',
        color: 'var(--color-primary-ink)',
        border: `1px solid ${error ? 'var(--color-ink)' : 'var(--color-primary)'}`,
        ...style,
      }}
    >
      {children}
    </p>
  );
}
