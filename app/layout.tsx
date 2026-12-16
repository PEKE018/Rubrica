import type { Metadata } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import Image from 'next/image';
import Link from 'next/link';
import './globals.css';
import { StoreProvider } from '@/lib/store';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
});

export const metadata: Metadata = {
  title: {
    default: 'Rúbrica — Tus vínculos, en orden',
    template: '%s · Rubrica',
  },
  description:
    'Guardá a las personas que conocés, recordá el contexto y mantené tus vínculos cerca.',
};

const nav = [
  { href: '/contactos', label: 'Contactos' },
  { href: '/listas', label: 'Listas' },
  { href: '/perfil', label: 'Perfil' },
  { href: '/acceso', label: 'Acceso' },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <header className="border-b border-black/10 bg-paper">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-4 px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="flex items-center gap-3"
              aria-label="Rubrica, inicio"
            >
              <Image
                src="/logo-rubrica-transparent.svg"
                alt="Rubrica"
                width={140}
                height={35}
                priority
              />
            </Link>
            <nav
              className="ml-auto flex items-center gap-1 text-sm"
              aria-label="Principal"
            >
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3 py-2 text-graphite transition-colors hover:bg-lilac/40 hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/contactos/nuevo"
                className="ml-2 rounded-full bg-brand px-4 py-2 font-medium text-white transition-opacity hover:opacity-90"
              >
                Nuevo contacto
              </Link>
            </nav>
          </div>
        </header>

        <div className="flex-1">
          <StoreProvider>{children}</StoreProvider>
        </div>

        <footer className="border-t border-black/10 bg-paper">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-6 text-sm text-graphite sm:px-8">
            <p className="font-serif text-base text-ink">Rubrica</p>
            <p>Gestión de contactos y listas.</p>
            <nav
              className="ml-auto flex flex-wrap gap-x-5 gap-y-2"
              aria-label="Legal"
            >
              <Link href="/privacidad" className="hover:text-brand">
                Privacidad
              </Link>
              <Link href="/terminos" className="hover:text-brand">
                Términos
              </Link>
              <Link href="/exportar-datos" className="hover:text-brand">
                Exportar datos
              </Link>
              <Link href="/eliminar-cuenta" className="hover:text-brand">
                Eliminar cuenta
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
