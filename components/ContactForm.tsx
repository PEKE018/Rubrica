'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Contact } from '@/lib/data';

export type ContactInput = Omit<Contact, 'id' | 'createdAt'>;

const empty: ContactInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  role: '',
  notes: '',
  favorite: false,
  photoPath: null,
};

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60';
const labelClass = 'mb-1.5 block text-sm font-medium text-graphite';

export default function ContactForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ContactInput;
  submitLabel: string;
  onSubmit: (input: ContactInput) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<ContactInput & { file?: File }>(
    initial ?? empty
  );
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const set = (key: keyof ContactInput, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
      setForm((prev) => ({ ...prev, file }));
    } else {
      setPreviewUrl(null);
      setForm((prev) => ({ ...prev, file: undefined }));
    }
  };

  const uploadPhoto = async (file: File) => {
    if (!supabase) {
      throw new Error('Supabase no está configurado.');
    }

    const allowedTypes: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = allowedTypes[file.type];
    if (!extension) {
      throw new Error('La foto debe estar en formato JPG, PNG o WebP.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('La foto no puede superar los 5 MB.');
    }

    const {
      data: { user: authenticatedUser },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!authenticatedUser) {
      throw new Error('Iniciá sesión para poder subir una foto.');
    }

    const filePath = `contactos/${authenticatedUser.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from('photos')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });
    if (uploadError) throw uploadError;
    return filePath;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() && !form.lastName.trim()) {
      setError('Escribí al menos un nombre o un apellido.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const photoPath = form.file
        ? await uploadPhoto(form.file)
        : (form.photoPath ?? null);
      onSubmit({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email,
        phone: form.phone,
        company: form.company,
        role: form.role,
        notes: form.notes,
        favorite: form.favorite,
        photoPath,
      });
    } catch (uploadError) {
      setError(
        'No se pudo guardar la foto: ' +
          (uploadError instanceof Error
            ? uploadError.message
            : 'Error desconocido.')
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-line bg-surface p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            Nombre *
          </label>
          <input
            id="firstName"
            className={inputClass}
            value={form.firstName}
            onChange={(e) => set('firstName', e.target.value)}
            placeholder="Lucía"
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="lastName" className={labelClass}>
            Apellido
          </label>
          <input
            id="lastName"
            className={inputClass}
            value={form.lastName}
            onChange={(e) => set('lastName', e.target.value)}
            placeholder="Fernández"
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="nombre@ejemplo.com"
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Teléfono
          </label>
          <input
            id="phone"
            type="tel"
            className={inputClass}
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            placeholder="+54 9 11 5555 0101"
          />
        </div>
        <div>
          <label htmlFor="company" className={labelClass}>
            Empresa
          </label>
          <input
            id="company"
            className={inputClass}
            value={form.company}
            onChange={(e) => set('company', e.target.value)}
            placeholder="Estudio Norte"
          />
        </div>
        <div>
          <label htmlFor="role" className={labelClass}>
            Rol / puesto
          </label>
          <input
            id="role"
            className={inputClass}
            value={form.role}
            onChange={(e) => set('role', e.target.value)}
            placeholder="Diseñadora"
          />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notas
        </label>
        <textarea
          id="notes"
          rows={3}
          className={inputClass}
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Algo para recordar de esta persona…"
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-graphite">
        <input
          type="checkbox"
          checked={form.favorite}
          onChange={(e) => set('favorite', e.target.checked)}
          className="h-4 w-4 accent-[#8170a8]"
        />
        Marcar como favorito
      </label>

      {/* Campo de upload de foto */}
      <div>
        <label htmlFor="photo" className={labelClass}>
          Foto de perfil
        </label>
        <input
          type="file"
          id="photo"
          accept=".png,.jpg,.jpeg,.webp"
          onChange={handleFileChange}
          className={inputClass}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="submit"
          disabled={uploading}
          className="rounded-full bg-brand px-6 py-2.5 font-medium text-white transition-opacity hover:opacity-90"
        >
          {uploading ? 'Guardando…' : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-line px-6 py-2.5 font-medium text-ink transition-colors hover:bg-lilac/40"
        >
          Cancelar
        </button>
      </div>

      {/* Mostrar vista previa de la foto si fue seleccionada */}
      {previewUrl && (
        <div className="mt-3">
          <Image
            src={previewUrl}
            alt="Vista previa"
            width={80}
            height={80}
            unoptimized
            className="rounded w-20 h-20 object-cover"
          />
          <p className="text-xs text-graphite mt-2">Vista previa</p>
        </div>
      )}
    </form>
  );
}
