'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60';

export default function AccesoPage() {
  const router = useRouter();
  const { user, setUser } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  if (user) {
    return (
      <main className="mx-auto w-full max-w-xl px-5 py-14 sm:px-8">
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Hola, {user.name}
        </h1>
        <p className="mt-3 text-graphite">
          Sesión local activa con <span className="text-ink">{user.email}</span>
          . En el MVP 1.0 los datos se guardan en este navegador; la
          autenticación real llega con el backend.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => router.push('/contactos')}
            className="rounded-full bg-brand px-6 py-2.5 font-medium text-white transition-opacity hover:opacity-90"
          >
            Ir a mis contactos
          </button>
          <button
            type="button"
            onClick={() => setUser(null)}
            className="rounded-full border border-line px-6 py-2.5 text-ink hover:bg-lilac/40"
          >
            Cerrar sesión
          </button>
        </div>
      </main>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Completá nombre y correo.');
      return;
    }
    setUser({ name: name.trim(), email: email.trim() });
    router.push('/contactos');
  };

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-14 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">Acceso</h1>
      <p className="mt-3 text-graphite">
        Acceso local del MVP: tus datos quedan en este navegador. Sin
        contraseñas ni servidor por ahora.
      </p>
      <form
        onSubmit={submit}
        className="mt-8 space-y-4 rounded-2xl border border-line bg-surface p-6"
      >
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            Tu nombre
          </label>
          <input
            id="name"
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Valentina"
            autoFocus
          />
        </div>
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vos@ejemplo.com"
          />
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
        >
          Entrar
        </button>
      </form>
    </main>
  );
}
