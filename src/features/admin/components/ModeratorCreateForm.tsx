'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field } from '@/components/ui';
import { FormFeedback } from '@/components/ui/FormFeedback';

export function ModeratorCreateForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/moderators', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Création impossible.');
      setForm({ name: '', email: '', password: '' });
      setMessage('Modérateur créé. Il peut se connecter via Administration.');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erreur réseau.');
    } finally {
      setLoading(false);
    }
  }

  return <form onSubmit={submit} className="card" style={{ padding: 24, display: 'grid', gap: 4 }}>
    <Field label="Nom complet"><input className="input" value={form.name} onChange={(event) => setForm((value) => ({ ...value, name: event.target.value }))} required /></Field>
    <Field label="Adresse e-mail"><input className="input" type="email" value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} required /></Field>
    <Field label="Mot de passe initial"><input className="input" type="password" minLength={8} value={form.password} onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))} required /></Field>
    {message && <FormFeedback tone={message.startsWith('Modérateur créé') ? 'success' : 'error'}>{message}</FormFeedback>}
    <div style={{ marginTop: 16 }}><Button type="submit" disabled={loading}>{loading ? 'Création…' : 'Créer le modérateur'}</Button></div>
  </form>;
}
