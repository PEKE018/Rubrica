import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacidad' };

export default function PrivacidadPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">Privacidad</h1>
      <div className="mt-6 space-y-5 leading-relaxed text-graphite">
        <p>
          En Rubrica MVP 1.0, tus contactos y listas se guardan localmente en
          este navegador (localStorage). No se envían a ningún servidor ni se
          comparten con terceros.
        </p>
        <p>
          Podés exportar tus datos en{' '}
          <a className="text-brand hover:underline" href="/exportar-datos">
            Exportar datos
          </a>{' '}
          y borrarlos en{' '}
          <a className="text-brand hover:underline" href="/eliminar-cuenta">
            Eliminar cuenta
          </a>{' '}
          en cualquier momento.
        </p>
        <p>
          Cuando exista backend y cuentas reales, esta política se actualizará
          con qué datos se guardan, por cuánto tiempo y cómo ejercer tus
          derechos.
        </p>
      </div>
    </main>
  );
}
