import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Términos' };

export default function TerminosPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">
        Términos de uso
      </h1>
      <div className="mt-6 space-y-5 leading-relaxed text-graphite">
        <p>
          Rubrica es una herramienta personal para organizar contactos y listas.
          Sos responsable de los datos que cargás y de contar con permiso para
          guardar información de otras personas.
        </p>
        <p>
          El MVP 1.0 funciona en modo local: si limpiás los datos del navegador
          o usás otro dispositivo, la información no se conserva. Exportá una
          copia desde{' '}
          <a className="text-brand hover:underline" href="/exportar-datos">
            Exportar datos
          </a>{' '}
          cuando la necesites.
        </p>
        <p>
          El servicio se ofrece tal cual, sin garantías. Estas condiciones se
          actualizarán junto con el lanzamiento con cuentas reales.
        </p>
      </div>
    </main>
  );
}
