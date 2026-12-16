'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { saveData } from '@/lib/data';

export default function EliminarCuentaPage() {
  const router = useRouter();
  const { contacts, lists, setUser, signOut, configured } = useStore();
  const [confirmText, setConfirmText] = useState('');
  const [done, setDone] = useState(false);

  const wipe = async () => {
    saveData({ contacts: [], lists: [], user: null });
    if (configured) {
      await signOut().catch(() => undefined);
    } else {
      setUser(null);
    }
    // Force reload so every screen re-reads the empty store.
    window.localStorage.removeItem('rubrica-mvp-v1');
    setDone(true);
  };

  if (done) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Datos eliminados
        </h1>
        <p className="mt-3 text-graphite">
          Se borró la información local. Recargá la página para empezar de cero.
        </p>
        <button
          type="button"
          onClick={() => router.push('/contactos')}
          className="mt-8 rounded-full bg-brand px-6 py-3 font-medium text-white hover:opacity-90"
        >
          Ir a contactos
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">
        Eliminar cuenta
      </h1>
      <p className="mt-3 leading-relaxed text-graphite">
        Esto borra los {contacts.length} contactos y {lists.length} listas
        guardados en este navegador. En el MVP 1.0 no hay servidor: no se puede
        recuperar. Escribí <strong className="text-ink">ELIMINAR</strong> para
        confirmar.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <input
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="ELIMINAR"
          aria-label="Escribí ELIMINAR para confirmar"
          className="rounded-xl border border-line bg-surface px-4 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60"
        />
        <button
          type="button"
          onClick={wipe}
          disabled={confirmText !== 'ELIMINAR'}
          className="rounded-full bg-brand px-6 py-2.5 font-medium text-white enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sí, eliminar todo
        </button>
      </div>
    </main>
  );
}
