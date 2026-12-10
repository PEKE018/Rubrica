'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { fullName, initials } from '@/lib/data';

export default function ContactosPage() {
  const { contacts, lists, toggleFavorite, deleteContact } = useStore();
  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts
      .filter((c) => !onlyFavorites || c.favorite)
      .filter(
        (c) =>
          !q ||
          fullName(c).toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          Number(b.favorite) - Number(a.favorite) ||
          fullName(a).localeCompare(fullName(b))
      );
  }, [contacts, query, onlyFavorites]);

  const memberships = (id: string) =>
    lists.filter((l) => l.contactIds.includes(id)).map((l) => l.name);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            Contactos
          </h1>
          <p className="mt-2 text-graphite">
            {contacts.length} {contacts.length === 1 ? 'contacto' : 'contactos'}{' '}
            en tu Rubrica.
          </p>
        </div>
        <Link
          href="/contactos/nuevo"
          className="rounded-full bg-brand px-5 py-2.5 font-medium text-white transition-opacity hover:opacity-90"
        >
          + Nuevo contacto
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre, correo o empresa…"
          aria-label="Buscar contactos"
          className="w-full max-w-md rounded-full border border-line bg-surface px-5 py-3 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60"
        />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-graphite">
          <input
            type="checkbox"
            checked={onlyFavorites}
            onChange={(e) => setOnlyFavorites(e.target.checked)}
            className="h-4 w-4 accent-[#8170a8]"
          />
          Solo favoritos
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="font-serif text-2xl text-ink">Sin resultados</p>
          <p className="mt-2 text-graphite">
            {query || onlyFavorites
              ? 'Probá con otra búsqueda o desactivá el filtro de favoritos.'
              : 'Todavía no hay contactos. Agregá el primero.'}
          </p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {filtered.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-4 px-5 py-4 hover:bg-lilac/20"
            >
              <span
                aria-hidden
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lilac/60 font-serif text-lg text-ink"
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
                <p className="truncate text-sm text-graphite">
                  {[c.role, c.company].filter(Boolean).join(' · ') || c.email}
                </p>
                {memberships(c.id).length > 0 && (
                  <p className="mt-1 flex flex-wrap gap-1.5">
                    {memberships(c.id).map((name) => (
                      <span
                        key={name}
                        className="rounded-full bg-lilac/50 px-2 py-0.5 text-xs text-ink"
                      >
                        {name}
                      </span>
                    ))}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggleFavorite(c.id)}
                aria-label={
                  c.favorite ? 'Quitar de favoritos' : 'Marcar como favorito'
                }
                aria-pressed={c.favorite}
                className={
                  c.favorite
                    ? 'text-brand'
                    : 'text-graphite/50 hover:text-brand'
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-6 w-6"
                  aria-hidden
                >
                  <path
                    d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.3 5 18.3 5c3.4 0 5.3 3.6 3.7 6.7C19.5 16.3 12 21 12 21Z"
                    transform="scale(.92) translate(1 1)"
                  />
                </svg>
              </button>
              <Link
                href={`/contactos/${c.id}/editar`}
                className="rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:bg-lilac/40"
              >
                Editar
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`¿Eliminar a ${fullName(c)}?`))
                    deleteContact(c.id);
                }}
                className="rounded-full border border-line px-3 py-1.5 text-sm text-graphite hover:border-red-300 hover:text-red-700"
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
