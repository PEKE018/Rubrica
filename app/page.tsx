import Link from 'next/link';

const features = [
  {
    title: 'Contactos',
    text: 'Cargá nombre, correo, teléfono, empresa y notas. Marcá favoritos y encontralos en segundos.',
    href: '/contactos',
    cta: 'Ver contactos',
  },
  {
    title: 'Listas',
    text: 'Agrupá a las personas como quieras: trabajo, familia o clientes, y gestioná los miembros.',
    href: '/listas',
    cta: 'Ver listas',
  },
  {
    title: 'Búsqueda',
    text: 'Buscá por nombre, correo o empresa desde el listado de contactos.',
    href: '/contactos',
    cta: 'Probar la búsqueda',
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <p className="mb-4 text-sm font-medium tracking-wide text-brand uppercase">
        Rubrica · MVP 1.0
      </p>
      <h1 className="max-w-2xl font-serif text-5xl leading-[1.05] text-ink sm:text-6xl">
        Tu agenda, simple y ordenada.
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-graphite">
        Gestión de contactos y listas: creá, editá y organizá a las personas que
        importan, sin ruido. El violeta queda solo para las acciones
        principales.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/contactos/nuevo"
          className="rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
        >
          Agregar un contacto
        </Link>
        <Link
          href="/listas"
          className="rounded-full border border-line px-6 py-3 font-medium text-ink transition-colors hover:bg-lilac/40"
        >
          Ir a mis listas
        </Link>
      </div>

      <section
        className="mt-16 grid gap-5 md:grid-cols-3"
        aria-label="Funciones principales"
      >
        {features.map((f) => (
          <article
            key={f.title}
            className="flex flex-col rounded-2xl border border-line bg-surface p-6"
          >
            <h2 className="font-serif text-2xl text-ink">{f.title}</h2>
            <p className="mt-3 flex-1 leading-relaxed text-graphite">
              {f.text}
            </p>
            <Link
              href={f.href}
              className="mt-5 font-medium text-brand hover:underline"
            >
              {f.cta} →
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
