'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { createClient, supabaseConfigured } from '@/lib/supabase/client';

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60';

type Mode = 'login' | 'register';

export default function AccesoPage() {
  const router = useRouter();
  const { user, setUser, signOut, configured, syncing, syncError } = useStore();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const configuredReal = configured && supabaseConfigured;

  if (user) {
    return (
      <main className="mx-auto w-full max-w-xl px-5 py-14 sm:px-8">
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Hola, {user.name}
        </h1>
        <p className="mt-3 text-graphite">
          Sesión activa con <span className="text-ink">{user.email}</span>.
          {configuredReal
            ? ' Tus contactos se sincronizan con la base de datos.'
            : ' Modo local: tus datos se guardan en este navegador.'}
        </p>
        {syncing && (
          <p className="mt-4 rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink">
            Sincronizando con la base de datos…
          </p>
        )}
        {syncError && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink"
          >
            Error de sincronización: {syncError}
          </p>
        )}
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
            onClick={async () => {
              if (configuredReal) {
                await signOut();
              } else {
                setUser(null);
              }
            }}
            className="rounded-full border border-line px-6 py-2.5 text-ink hover:bg-lilac/40"
          >
            Cerrar sesión
          </button>
        </div>
      </main>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !password) {
      setError('Completá correo y contraseña.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Completá tu nombre.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    // Modo local sin configuración: acceso rápido del MVP (sin contraseña real)
    if (!configuredReal) {
      setUser({
        name: name.trim() || email.split('@')[0],
        email: email.trim(),
      });
      router.push('/contactos');
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError('Falta configurar Supabase (variables de entorno).');
      return;
    }

    setBusy(true);
    try {
      const origin = window.location.origin;
      if (mode === 'register') {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${origin}/auth/confirm?next=/contactos`,
          },
        });
        if (err) {
          setError(err.message);
          return;
        }
        if (data.session) {
          router.push('/contactos');
          router.refresh();
        } else {
          setInfo(
            'Ya casi: revisá tu correo y confirmá la cuenta con el enlace que te enviamos. Después iniciá sesión.'
          );
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) {
          setError(
            err.message === 'Email not confirmed'
              ? 'Confirmá tu correo con el enlace que te enviamos y volvé a intentar.'
              : err.message
          );
          return;
        }
        router.push('/contactos');
        router.refresh();
      }
    } catch {
      setError('No se pudo conectar. Revisá tu conexión e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-14 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">Acceso</h1>
      <p className="mt-3 text-graphite">
        {configuredReal
          ? 'Iniciá sesión o creá tu cuenta. Tus contactos se guardan en la base de datos (PostgreSQL vía Supabase) y solo vos podés verlos.'
          : 'Acceso local del MVP: tus datos quedan en este navegador. Configurá Supabase en .env.local para acceso real con contraseña.'}
      </p>

      {!configuredReal && (
        <p className="mt-4 rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink">
          Supabase no está configurado todavía. Creá un proyecto en
          supabase.com, copiá la URL y la clave anon en{' '}
          <code className="font-mono">.env.local</code> y ejecutá la migración
          SQL. Mientras tanto, este acceso rápido funciona solo en tu navegador.
        </p>
      )}

      <div
        className="mt-8 flex gap-2"
        role="tablist"
        aria-label="Modo de acceso"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          onClick={() => {
            setMode('login');
            setError('');
            setInfo('');
          }}
          className={
            mode === 'login'
              ? 'rounded-full bg-brand px-5 py-2 font-medium text-white'
              : 'rounded-full border border-line px-5 py-2 text-ink hover:bg-lilac/40'
          }
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          onClick={() => {
            setMode('register');
            setError('');
            setInfo('');
          }}
          className={
            mode === 'register'
              ? 'rounded-full bg-brand px-5 py-2 font-medium text-white'
              : 'rounded-full border border-line px-5 py-2 text-ink hover:bg-lilac/40'
          }
        >
          Crear cuenta
        </button>
      </div>

      <form
        onSubmit={submit}
        className="mt-6 space-y-4 rounded-2xl border border-line bg-surface p-6"
      >
        {mode === 'register' && (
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
              autoComplete="name"
              autoFocus={mode === 'register'}
            />
          </div>
        )}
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
            autoComplete="email"
            autoFocus={mode === 'login'}
          />
        </div>
        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={
              mode === 'register' ? 'new-password' : 'current-password'
            }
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
        {info && (
          <p className="rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink">
            {info}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy
            ? 'Procesando…'
            : mode === 'register'
              ? 'Crear cuenta'
              : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
