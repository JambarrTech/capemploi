'use client';

import { useState } from 'react';

export function FavoriteButton({ offerId, initialSaved = false }: { offerId: string; initialSaved?: boolean }) {
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (loading) return;
    const next = !saved;
    setLoading(true);
    setSaved(next);
    try {
      const response = await fetch(`/api/favorites/${offerId}`, { method: next ? 'POST' : 'DELETE' });
      if (!response.ok) throw new Error();
    } catch {
      setSaved(!next);
      window.alert('Connectez-vous avec un compte candidat pour enregistrer une offre.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      className={`favorite-button${saved ? ' is-saved' : ''}`}
      aria-label={saved ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      aria-pressed={saved}
      onClick={() => void toggle()}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-8-4.7-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 11c0 5.3-8 10-8 10Z" />
      </svg>
    </button>
  );
}
