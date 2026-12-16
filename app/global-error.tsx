'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Basic monitoring: log the error so Firebase App Hosting captures it in Cloud Logging.
    console.error('Rubrica global error:', error);
  }, [error]);

  return (
    <html lang="es">
      <body className="flex min-h-full flex-col items-center justify-center gap-6 bg-paper px-5 py-16 text-center font-sans text-ink">
        <p className="font-mono text-xs tracking-widest text-brand uppercase">
          Error
        </p>
        <h1 className="font-serif text-5xl leading-tight sm:text-6xl">
          Algo salió muy mal
        </h1>
        <p className="max-w-md text-lg leading-relaxed text-graphite">
          La aplicación encontró un problema inesperado. Podés intentar de nuevo.
        </p>
        {error?.digest ? (
          <p className="font-mono text-xs text-graphite/60">
            Referencia: {error.digest}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-brand px-6 py-3 font-medium text-white transition-transform hover:-translate-y-0.5 hover:opacity-90"
        >
          Intentar de nuevo
        </button>
      </body>
    </html>
  );
}
