'use client';

import Image from 'next/image';
import { Suspense, use, useEffect, useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useStore } from '@/lib/store';
import { fullName, initials } from '@/lib/data';
import { createClient } from '@/lib/supabase/client';

function ContactPhoto({
  photoPath,
  name,
  fallback,
}: {
  photoPath: string | null | undefined;
  name: string;
  fallback: string;
}) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPhoto(path: string) {
      const supabase = createClient();
      if (!supabase) {
        setError('Supabase no está configurado.');
        return;
      }

      try {
        const { data, error: signedUrlError } = await supabase.storage
          .from('photos')
          .createSignedUrl(path, 60 * 60);
        if (!active) return;
        if (signedUrlError) {
          setError(signedUrlError.message);
          return;
        }
        setSignedUrl(data.signedUrl);
      } catch (photoError) {
        if (!active) return;
        setError(
          photoError instanceof Error
            ? photoError.message
            : 'Error desconocido.'
        );
      }
    }

    if (photoPath) void loadPhoto(photoPath);
    return () => {
      active = false;
    };
  }, [photoPath]);

  return (
    <div>
      {signedUrl ? (
        <Image
          src={signedUrl}
          alt={`Foto de perfil de ${name}`}
          width={80}
          height={80}
          unoptimized
          className="h-20 w-20 rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex h-20 w-20 items-center justify-center rounded-full bg-lilac/60 font-serif text-3xl text-ink"
        >
          {fallback}
        </span>
      )}
      {error && (
        <p role="alert" className="mt-2 max-w-48 text-xs text-graphite">
          No se pudo cargar la foto: {error}
        </p>
      )}
    </div>
  );
}

function ContactDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { contacts, lists, toggleFavorite, toggleListMember, deleteContact } =
    useStore();
  const contact = contacts.find((c) => c.id === id);
  if (!contact) notFound();

  const rows: [string, string][] = [
    ['Correo', contact.email],
    ['Teléfono', contact.phone],
    ['Empresa', contact.company],
    ['Rol', contact.role],
  ].filter(([, v]) => v.trim() !== '') as [string, string][];

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <Link
        href="/contactos"
        className="text-sm font-medium text-brand hover:underline"
      >
        ← Volver a contactos
      </Link>

      <div className="mt-6 flex flex-wrap items-start gap-5">
        <ContactPhoto
          key={contact.photoPath ?? 'no-photo'}
          photoPath={contact.photoPath}
          name={fullName(contact)}
          fallback={initials(contact)}
        />
        <div className="flex-1">
          <h1 className="font-serif text-4xl text-ink sm:text-5xl">
            {fullName(contact)}
          </h1>
          <p className="mt-1 text-graphite">
            {[contact.role, contact.company].filter(Boolean).join(' · ') ||
              'Sin empresa ni rol'}
          </p>
          {contact.favorite && (
            <span className="mt-3 inline-block rounded-full bg-lilac/60 px-3 py-1 text-xs font-medium text-ink">
              Favorito
            </span>
          )}
        </div>
      </div>

      <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[110px_1fr] gap-3 px-5 py-4"
          >
            <dt className="text-sm text-graphite">{label}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
        {contact.notes && (
          <div className="grid grid-cols-[110px_1fr] gap-3 px-5 py-4">
            <dt className="text-sm text-graphite">Notas</dt>
            <dd className="whitespace-pre-line text-ink">{contact.notes}</dd>
          </div>
        )}
        {rows.length === 0 && !contact.notes && (
          <p className="px-5 py-4 text-graphite">
            Sin datos de contacto cargados todavía.
          </p>
        )}
      </dl>

      <section
        className="mt-8 rounded-2xl border border-line bg-surface p-5"
        aria-label="Listas de este contacto"
      >
        <h2 className="font-serif text-2xl text-ink">Listas</h2>
        <p className="mt-1 text-sm text-graphite">
          Activá o desactivá la pertenencia a cada lista.
        </p>
        <ul className="mt-4 space-y-2">
          {lists.map((list) => {
            const member = list.contactIds.includes(contact.id);
            return (
              <li
                key={list.id}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-ink">{list.name}</span>
                <button
                  type="button"
                  onClick={() => toggleListMember(list.id, contact.id)}
                  aria-pressed={member}
                  className={
                    member
                      ? 'rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-white hover:opacity-90'
                      : 'rounded-full border border-line px-4 py-1.5 text-sm text-ink hover:bg-lilac/40'
                  }
                >
                  {member ? 'En la lista ✓' : 'Agregar'}
                </button>
              </li>
            );
          })}
          {lists.length === 0 && (
            <li className="text-sm text-graphite">Todavía no hay listas.</li>
          )}
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/contactos/${contact.id}/editar`}
          className="rounded-full bg-brand px-5 py-2.5 font-medium text-white transition-opacity hover:opacity-90"
        >
          Editar
        </Link>
        <button
          type="button"
          onClick={() => toggleFavorite(contact.id)}
          className="rounded-full border border-line px-5 py-2.5 text-ink transition-colors hover:bg-lilac/40"
        >
          {contact.favorite ? 'Quitar de favoritos' : 'Marcar favorito'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`¿Eliminar a ${fullName(contact)}?`))
              deleteContact(contact.id);
          }}
          className="rounded-full border border-line px-5 py-2.5 text-graphite hover:border-red-300 hover:text-red-700"
        >
          Eliminar
        </button>
      </div>
    </main>
  );
}

export default function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
          <p className="text-graphite">Cargando…</p>
        </main>
      }
    >
      <ContactDetailContent params={params} />
    </Suspense>
  );
}
