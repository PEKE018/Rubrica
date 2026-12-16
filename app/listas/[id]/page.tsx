'use client';

import { Suspense, use, useState } from 'react';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { fullName, initials } from '@/lib/data';

function ListaDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { lists, contacts, toggleListMember, deleteList } = useStore();
  const [query, setQuery] = useState('');
  const list = lists.find((l) => l.id === id);
  if (!list) notFound();

  const members = contacts.filter((c) => list.contactIds.includes(c.id));
  const q = query.trim().toLowerCase();
  const candidates = contacts
    .filter((c) => !list.contactIds.includes(c.id))
    .filter(
      (c) =>
        !q ||
        fullName(c).toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    )
    .sort((a, b) => fullName(a).localeCompare(fullName(b)));

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8">
      <Link
        href="/listas"
        className="text-sm font-medium text-brand hover:underline"
      >
        ← Volver a listas
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            {list.name}
          </h1>
          <p className="mt-2 text-graphite">
            {list.description || 'Sin descripción.'}
          </p>
          <p className="mt-1 text-sm text-graphite">
            {members.length} {members.length === 1 ? 'miembro' : 'miembros'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                `¿Eliminar la lista “${list.name}”? Los contactos no se borran.`
              )
            ) {
              deleteList(list.id);
              router.push('/listas');
            }
          }}
          className="rounded-full border border-line px-4 py-2 text-sm text-graphite hover:border-red-300 hover:text-red-700"
        >
          Eliminar lista
        </button>
      </div>

      <section className="mt-8" aria-label="Miembros actuales">
        <h2 className="font-serif text-2xl text-ink">Miembros</h2>
        {members.length === 0 ? (
          <p className="mt-3 text-graphite">
            Esta lista todavía no tiene miembros. Agregá contactos abajo.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
            {members.map((c) => (
              <li key={c.id} className="flex items-center gap-4 px-5 py-4">
                <span
                  aria-hidden
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac/60 font-serif text-ink"
                >
                  {initials(c)}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/contactos/${c.id}`}
                    className="font-medium text-ink hover:text-brand"
                  >
                    {fullName(c)}
                  </Link>
                  <p className="truncate text-sm text-graphite">{c.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleListMember(list.id, c.id)}
                  className="rounded-full border border-line px-3 py-1.5 text-sm text-graphite hover:border-red-300 hover:text-red-700"
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10" aria-label="Agregar miembros">
        <h2 className="font-serif text-2xl text-ink">Agregar contactos</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar contactos para agregar…"
          aria-label="Buscar contactos para agregar"
          className="mt-4 w-full max-w-md rounded-full border border-line bg-surface px-5 py-3 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60"
        />
        {candidates.length === 0 ? (
          <p className="mt-4 text-graphite">
            No hay contactos disponibles para agregar.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {candidates.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3"
              >
                <span className="text-ink">
                  {fullName(c)}{' '}
                  <span className="text-sm text-graphite">· {c.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleListMember(list.id, c.id)}
                  className="rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Agregar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function ListaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8">
          <p className="text-graphite">Cargando…</p>
        </main>
      }
    >
      <ListaDetailContent params={params} />
    </Suspense>
  );
}
