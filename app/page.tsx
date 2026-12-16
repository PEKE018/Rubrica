import Link from 'next/link';

const steps = [
  {
    number: '01',
    title: 'Guardá el encuentro',
    text: 'Sumá los datos que te sirven y no dependas de encontrar ese chat justo cuando lo necesitás.',
  },
  {
    number: '02',
    title: 'Acordate del contexto',
    text: 'Una nota, una empresa, una foto: pequeños detalles que ayudan a retomar cada vínculo.',
  },
  {
    number: '03',
    title: 'Ordená a tu manera',
    text: 'Armá listas para proyectos, trabajo, comunidad o cualquier parte de tu vida.',
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-28">
        <div className="relative z-10">
          <p className="mb-6 flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-brand uppercase">
            <span className="h-2 w-2 rounded-full bg-brand" aria-hidden />
            Un lugar para tus vínculos
          </p>
          <h1 className="max-w-2xl font-serif text-6xl leading-[0.98] tracking-tight text-ink sm:text-7xl lg:text-8xl">
            Las buenas conexiones merecen algo mejor que una planilla.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-graphite sm:text-xl">
            Rúbrica te ayuda a guardar a las personas que conocés, recordar el
            contexto y mantener tus vínculos cerca. Para el trabajo, tus
            proyectos y todo lo que compartís.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/acceso"
              className="rounded-full bg-brand px-6 py-3 font-medium text-white transition-transform hover:-translate-y-0.5 hover:opacity-90"
            >
              Empezar mi Rúbrica
            </Link>
            <Link
              href="#como-funciona"
              className="rounded-full border border-line px-6 py-3 font-medium text-ink transition-colors hover:bg-lilac/30"
            >
              Conocer la idea
            </Link>
          </div>
          <p className="mt-5 text-sm text-graphite/80">
            Simple para empezar. Tus contactos, a tu manera.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
          <div
            aria-hidden
            className="absolute -inset-5 rotate-3 rounded-[2rem] bg-lilac/40 sm:-inset-7"
          />
          <div className="relative rounded-[1.6rem] border border-ink/10 bg-[#fffefa] p-5 shadow-[0_24px_70px_-35px_rgba(27,22,44,0.45)] sm:p-8">
            <div className="flex items-center justify-between border-b border-dashed border-ink/20 pb-4">
              <span className="font-serif text-2xl text-ink">Rúbrica</span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-graphite/60 uppercase">
                Cuaderno de vínculos
              </span>
            </div>

            <div className="py-7">
              <p className="font-mono text-[10px] tracking-[0.18em] text-brand uppercase">
                Una persona para recordar
              </p>
              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#e8dfd0] font-serif text-2xl text-ink">
                  AM
                </div>
                <div>
                  <h2 className="font-serif text-3xl leading-tight text-ink">
                    Alex M.
                  </h2>
                  <p className="mt-1 text-sm text-graphite">
                    Diseño · Proyecto Norte
                  </p>
                </div>
                <span
                  aria-label="Favorito"
                  className="ml-auto text-xl text-brand"
                >
                  ♥
                </span>
              </div>
              <div className="mt-6 border-l-2 border-lilac pl-4">
                <p className="text-sm leading-relaxed text-graphite">
                  “Nos conocimos en la muestra. Le interesa colaborar en la
                  próxima edición.”
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-dashed border-ink/20 pt-5">
              {['Proyecto Norte', 'Para retomar', 'Favoritos'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-ink/10 px-3 py-1.5 text-xs text-graphite"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl bg-[#f4f1ea] px-4 py-3">
              <span className="text-xs text-graphite">
                Cada vínculo tiene su historia.
              </span>
              <span aria-hidden className="font-serif text-xl text-brand">
                ↗
              </span>
            </div>
          </div>
          <p className="relative mt-5 text-center font-serif text-lg italic text-graphite">
            Un detalle a tiempo puede abrir una buena conversación.
          </p>
        </div>
      </section>

      <section
        id="como-funciona"
        className="border-y border-ink/10 bg-[#f2f0eb] py-16 sm:py-24"
      >
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">
                Menos ruido, más memoria
              </p>
              <h2 className="mt-4 max-w-md font-serif text-4xl leading-tight text-ink sm:text-5xl">
                No es cuánta gente conocés. Es poder estar presente.
              </h2>
            </div>
            <p className="max-w-xl text-lg leading-relaxed text-graphite md:justify-self-end">
              Nombres que se pierden entre conversaciones, ideas que quedan en
              una nota suelta, personas con las que querías volver a hablar.
              Rúbrica les da un lugar, sin convertir tus relaciones en una
              planilla de ventas.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-ink/10 bg-[#fffefa] p-6 sm:p-7"
              >
                <p className="font-mono text-xs tracking-widest text-brand">
                  {step.number} / 03
                </p>
                <h3 className="mt-8 font-serif text-2xl text-ink">
                  {step.title}
                </h3>
                <p className="mt-3 leading-relaxed text-graphite">
                  {step.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-16 sm:px-8 sm:py-24 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="font-serif text-3xl leading-snug text-ink sm:text-4xl">
            Para las personas que te cruzás, las ideas que nacen y los caminos
            que todavía no sabés a dónde llevan.
          </p>
          <p className="mt-4 text-graphite">
            Una forma más humana de llevar tu agenda de contactos.
          </p>
        </div>
        <Link
          href="/acceso"
          className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-ink px-6 py-3 font-medium text-white transition-transform hover:-translate-y-0.5"
        >
          Crear mi cuenta
          <span aria-hidden>→</span>
        </Link>
      </section>
    </main>
  );
}
