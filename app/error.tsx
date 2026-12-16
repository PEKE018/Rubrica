'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Basic monitoring: log the error so Firebase App Hosting captures it in Cloud Logging.
    console.error('Rubrica runtime error:', error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-5 py-16 text-center sm:px-8">
      <p className="font-mono text-xs tracking-widest text-brand uppercase">
        Error
      </p>
      <h1 className="font-serif text-5xl leading-tight text-ink sm:text-6xl">
        Algo salió mal
      </h1>
      <p className="max-w-md text-lg leading-relaxed text-graphite">
        Ocurrió un problema inesperado. Podés intentar de nuevo o volver al
        inicio.
      </p>
      {error?.digest ? (
        <p className="font-mono text-xs text-graphite/60">
          Referencia: {error.digest}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-brand px-6 py-3 font-medium text-white transition-transform hover:-translate-y-0.5 hover:opacity-90"
        >
          Intentar de nuevo
        </button>
        <Link
          href="/"
          className="rounded-full border border-line px-6 py-3 font-medium text-ink transition-colors hover:bg-lilac/30"
        >
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
