'use client';

import { Suspense, use } from 'react';
import { useRouter } from 'next/navigation';
import { notFound } from 'next/navigation';
import ContactForm from '@/components/ContactForm';
import { useStore } from '@/lib/store';

function EditarContactoContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { contacts, updateContact } = useStore();
  const contact = contacts.find((c) => c.id === id);
  if (!contact) notFound();
  const initial = {
    firstName: contact.firstName,
    lastName: contact.lastName,
    email: contact.email,
    phone: contact.phone,
    company: contact.company,
    role: contact.role,
    notes: contact.notes,
    favorite: contact.favorite,
    photoPath: contact.photoPath,
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">
        Editar contacto
      </h1>
      <p className="mt-2 text-graphite">
        Actualizá los datos y guardá los cambios.
      </p>
      <div className="mt-8">
        <ContactForm
          initial={initial}
          submitLabel="Guardar cambios"
          onCancel={() => router.push(`/contactos/${id}`)}
          onSubmit={(input) => {
            updateContact(id, input);
            router.push(`/contactos/${id}`);
          }}
        />
      </div>
    </main>
  );
}

export default function EditarContactoPage({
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
      <EditarContactoContent params={params} />
    </Suspense>
  );
}