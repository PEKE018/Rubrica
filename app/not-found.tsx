'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-5 py-16 text-center sm:px-8">
      <p className="font-mono text-xs tracking-widest text-brand uppercase">
        404
      </p>
      <h1 className="font-serif text-5xl leading-tight text-ink sm:text-6xl">
        Esta página no existe
      </h1>
      <p className="max-w-md text-lg leading-relaxed text-graphite">
        El enlace puede estar mal escrito o la página se movió. Volvé al inicio
        y seguí explorando tus vínculos.
      </p>
      <Link
        href="/"
        className="rounded-full bg-brand px-6 py-3 font-medium text-white transition-transform hover:-translate-y-0.5 hover:opacity-90"
      >
        Ir al inicio
      </Link>
    </main>
  );
}
