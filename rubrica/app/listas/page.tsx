'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';

const inputClass =
  'rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60';

export default function ListasPage() {
  const { lists, contacts, addList, deleteList } = useStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('La lista necesita un nombre.');
      return;
    }
    addList(name.trim(), description.trim());
    setName('');
    setDescription('');
    setError('');
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">Listas</h1>
      <p className="mt-2 text-graphite">
        {lists.length} {lists.length === 1 ? 'lista' : 'listas'} ·{' '}
        {contacts.length} contactos en total.
      </p>

      <form
        onSubmit={create}
        className="mt-8 rounded-2xl border border-line bg-surface p-5"
      >
        <h2 className="font-serif text-2xl text-ink">Nueva lista</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.4fr_auto]">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre, ej. Trabajo"
            aria-label="Nombre de la lista"
            className={inputClass}
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripción (opcional)"
            aria-label="Descripción de la lista"
            className={inputClass}
          />
          <button
            type="submit"
            className="rounded-full bg-brand px-5 py-2.5 font-medium text-white transition-opacity hover:opacity-90"
          >
            Crear lista
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      {lists.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-graphite">
          Todavía no hay listas. Creá la primera arriba.
        </p>
      ) : (
        <section
          className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Mis listas"
        >
          {lists.map((list) => (
            <article
              key={list.id}
              className="flex flex-col rounded-2xl border border-line bg-surface p-6"
            >
              <h2 className="font-serif text-2xl text-ink">
                <Link href={`/listas/${list.id}`} className="hover:text-brand">
                  {list.name}
                </Link>
              </h2>
              <p className="mt-2 flex-1 text-graphite">
                {list.description || 'Sin descripción.'}
              </p>
              <p className="mt-4 text-sm text-graphite">
                {list.contactIds.length}{' '}
                {list.contactIds.length === 1 ? 'miembro' : 'miembros'}
              </p>
              <div className="mt-4 flex gap-2">
                <Link
                  href={`/listas/${list.id}`}
                  className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Ver miembros
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`¿Eliminar la lista “${list.name}”?`))
                      deleteList(list.id);
                  }}
                  className="rounded-full border border-line px-4 py-2 text-sm text-graphite hover:border-red-300 hover:text-red-700"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
