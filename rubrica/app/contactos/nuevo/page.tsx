'use client';

import { useRouter } from 'next/navigation';
import ContactForm from '@/components/ContactForm';
import { useStore } from '@/lib/store';

export default function NuevoContactoPage() {
  const router = useRouter();
  const { addContact } = useStore();

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">
        Nuevo contacto
      </h1>
      <p className="mt-2 text-graphite">
        Completá los datos y guardá. Podés editarlo cuando quieras.
      </p>
      <div className="mt-8">
        <ContactForm
          submitLabel="Guardar contacto"
          onCancel={() => router.push('/contactos')}
          onSubmit={(input) => {
            addContact(input);
            router.push('/contactos');
          }}
        />
      </div>
    </main>
  );
}
