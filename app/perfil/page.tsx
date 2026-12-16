'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { createClient, supabaseConfigured } from '@/lib/supabase/client';
import { loadProfile, upsertProfile } from '@/lib/supabase/data';
import type { ArtistProfile } from '@/lib/data';

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-graphite/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-lilac/60';

const PROFILE_KEY = 'rubrica-profile-v1';

function loadLocalProfile(): ArtistProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ArtistProfile;
  } catch {
    return null;
  }
}

function saveLocalProfile(profile: ArtistProfile) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export default function PerfilPage() {
  const router = useRouter();
  const { user, configured } = useStore();
  const configuredReal = configured && supabaseConfigured;

  const [profile, setProfile] = useState<ArtistProfile>({
    artistName: '',
    artType: '',
    profession: '',
    bio: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    const currentUser = user;

    async function load() {
      setLoading(true);
      try {
        if (configuredReal) {
          const supabase = createClient();
          if (supabase) {
            // We need userId; fetch session
            const { data } = await supabase.auth.getUser();
            const uid = data.user?.id;
            if (uid) {
              const remote = await loadProfile(supabase, uid);
              if (remote) setProfile(remote);
              else setProfile((p) => ({ ...p, artistName: currentUser.name }));
              setLoading(false);
              return;
            }
          }
        }
        const local = loadLocalProfile();
        if (local) setProfile(local);
        else setProfile((p) => ({ ...p, artistName: currentUser.name }));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error al cargar el perfil');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [user, configuredReal]);

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-xl px-5 py-14 sm:px-8">
        <h1 className="font-serif text-4xl text-ink sm:text-5xl">
          Perfil del artista
        </h1>
        <p className="mt-3 text-graphite">
          Necesitás iniciar sesión para configurar tu perfil.
        </p>
        <button
          type="button"
          onClick={() => router.push('/acceso')}
          className="mt-8 rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
        >
          Ir a acceso
        </button>
      </main>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    if (!profile.artistName.trim()) {
      setError('El nombre artístico es obligatorio.');
      return;
    }
    setSaving(true);
    try {
      if (configuredReal) {
        const supabase = createClient();
        if (supabase) {
          const { data } = await supabase.auth.getUser();
          const uid = data.user?.id;
          if (uid) {
            await upsertProfile(supabase, uid, profile);
          }
        }
      } else {
        saveLocalProfile(profile);
      }
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar el perfil');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">
        Perfil del artista
      </h1>
      <p className="mt-2 text-graphite">
        Configurá tu identidad artística. Esta información se guarda
        {configuredReal ? ' en tu cuenta' : ' en este navegador'}.
      </p>

      {loading ? (
        <p className="mt-10 text-graphite">Cargando…</p>
      ) : (
        <form
          onSubmit={submit}
          className="mt-8 space-y-5 rounded-2xl border border-line bg-surface p-6"
        >
          <div>
            <label
              htmlFor="artistName"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              Nombre artístico
            </label>
            <input
              id="artistName"
              className={inputClass}
              value={profile.artistName}
              onChange={(e) =>
                setProfile((p) => ({ ...p, artistName: e.target.value }))
              }
              placeholder="Tu nombre o alias artístico"
              autoFocus
            />
          </div>

          <div>
            <label
              htmlFor="artType"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              Tipo de arte
            </label>
            <input
              id="artType"
              className={inputClass}
              value={profile.artType}
              onChange={(e) =>
                setProfile((p) => ({ ...p, artType: e.target.value }))
              }
              placeholder="Ej. DJ, productor musical, cantante…"
            />
          </div>

          <div>
            <label
              htmlFor="profession"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              A qué se dedica
            </label>
            <input
              id="profession"
              className={inputClass}
              value={profile.profession}
              onChange={(e) =>
                setProfile((p) => ({ ...p, profession: e.target.value }))
              }
              placeholder="Ej. Producción musical, eventos en vivo…"
            />
          </div>

          <div>
            <label
              htmlFor="bio"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              Bio corta
            </label>
            <textarea
              id="bio"
              className={inputClass}
              rows={4}
              value={profile.bio}
              onChange={(e) =>
                setProfile((p) => ({ ...p, bio: e.target.value }))
              }
              placeholder="Contá brevemente quién sos y qué hacés."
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
          {saved && (
            <p className="rounded-xl bg-lilac/40 px-4 py-3 text-sm text-ink">
              Perfil guardado correctamente.
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Guardando…' : 'Guardar perfil'}
          </button>
        </form>
      )}
    </main>
  );
}
