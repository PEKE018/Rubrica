'use client';

import { useState } from 'react';
import type { Contact } from '@/lib/data';

export type ContactInput = Omit<Contact, 'id' | 'createdAt'>;

const empty: ContactInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  role: '',
  notes: '',
  favorite: false,
};

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60';
const labelClass = 'mb-1.5 block text-sm font-medium text-graphite';

export default function ContactForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ContactInput;
  submitLabel: string;
  onSubmit: (input: ContactInput) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<ContactInput>(initial ?? empty);
  const [error, setError] = useState('');

  const set = (key: keyof ContactInput, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() && !form.lastName.trim()) {
      setError('Escribí al menos un nombre o un apellido.');
      return;
    }
    onSubmit({
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-line bg-surface p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            Nombre *
          </label>
          <input
            id="firstName"
            className={inputClass}
            value={form.firstName}
            onChange={(e) => set('firstName', e.target.value)}
            placeholder="Lucía"
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="lastName" className={labelClass}>
            Apellido
          </label>
          <input
            id="lastName"
            className={inputClass}
            value={form.lastName}
            onChange={(e) => set('lastName', e.target.value)}
            placeholder="Fernández"
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="nombre@ejemplo.com"
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Teléfono
          </label>
          <input
            id="phone"
            type="tel"
            className={inputClass}
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            placeholder="+54 9 11 5555 0101"
          />
        </div>
        <div>
          <label htmlFor="company" className={labelClass}>
            Empresa
          </label>
          <input
            id="company"
            className={inputClass}
            value={form.company}
            onChange={(e) => set('company', e.target.value)}
            placeholder="Estudio Norte"
          />
        </div>
        <div>
          <label htmlFor="role" className={labelClass}>
            Rol / puesto
          </label>
          <input
            id="role"
            className={inputClass}
            value={form.role}
            onChange={(e) => set('role', e.target.value)}
            placeholder="Diseñadora"
          />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notas
        </label>
        <textarea
          id="notes"
          rows={3}
          className={inputClass}
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Algo para recordar de esta persona…"
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-graphite">
        <input
          type="checkbox"
          checked={form.favorite}
          onChange={(e) => set('favorite', e.target.checked)}
          className="h-4 w-4 accent-[#8170a8]"
        />
        Marcar como favorito
      </label>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="submit"
          className="rounded-full bg-brand px-6 py-2.5 font-medium text-white transition-opacity hover:opacity-90"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-line px-6 py-2.5 font-medium text-ink transition-colors hover:bg-lilac/40"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
