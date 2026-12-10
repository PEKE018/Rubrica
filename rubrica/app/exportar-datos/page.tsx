'use client';

import { useStore } from '@/lib/store';
import { fullName } from '@/lib/data';

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportarDatosPage() {
  const { contacts, lists, user } = useStore();

  const exportJson = () =>
    download(
      'rubrica-datos.json',
      JSON.stringify(
        { exportedAt: new Date().toISOString(), user, contacts, lists },
        null,
        2
      ),
      'application/json'
    );

  const exportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = [
      ['Nombre', 'Correo', 'Telefono', 'Empresa', 'Rol', 'Notas', 'Favorito'],
      ...contacts.map((c) => [
        fullName(c),
        c.email,
        c.phone,
        c.company,
        c.role,
        c.notes,
        c.favorite ? 'Si' : 'No',
      ]),
    ];
    download(
      'rubrica-contactos.csv',
      rows.map((r) => r.map(esc).join(',')).join('\n'),
      'text/csv'
    );
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">
        Exportar datos
      </h1>
      <p className="mt-3 text-graphite">
        Descargá una copia de tus {contacts.length} contactos y {lists.length}{' '}
        listas guardados en este navegador.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={exportJson}
          className="rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
        >
          Descargar JSON
        </button>
        <button
          type="button"
          onClick={exportCsv}
          className="rounded-full border border-line px-6 py-3 text-ink hover:bg-lilac/40"
        >
          Descargar CSV de contactos
        </button>
      </div>
    </main>
  );
}
