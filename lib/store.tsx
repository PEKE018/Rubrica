'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { AppData, Contact, ContactList, loadData, saveData, uid } from './data';
import { createClient } from './supabase/client';
import {
  deleteContactRemote,
  deleteListRemote,
  importLocalToSupabase,
  loadFromSupabase,
  setListMemberRemote,
  upsertContact,
  upsertList,
} from './supabase/data';

type Store = AppData & {
  addContact: (input: Omit<Contact, 'id' | 'createdAt'>) => Contact;
  updateContact: (id: string, input: Omit<Contact, 'id' | 'createdAt'>) => void;
  deleteContact: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addList: (name: string, description: string) => ContactList;
  deleteList: (id: string) => void;
  toggleListMember: (listId: string, contactId: string) => void;
  setUser: (user: { name: string; email: string } | null) => void;
  signOut: () => Promise<void>;
  configured: boolean;
  syncing: boolean;
  syncError: string | null;
};

const StoreContext = createContext<Store | null>(null);

const empty: AppData = { contacts: [], lists: [], user: null };

function userName(u: User | null): { name: string; email: string } | null {
  if (!u) return null;
  const meta = u.user_metadata as Record<string, unknown> | undefined;
  const name =
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    (typeof meta?.name === 'string' && meta.name) ||
    u.email?.split('@')[0] ||
    'Usuario';
  return { name, email: u.email ?? '' };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const configured = Boolean(supabase);
  const [data, setData] = useState<AppData>(() => {
    if (typeof window === 'undefined') return empty;
    return loadData();
  });
  const [session, setSession] = useState<Session | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);
  const remoteRef = useRef(false);

  // Suscripción a cambios de sesión de Supabase
  // onAuthStateChange dispara INITIAL_SESSION inmediatamente;
  // deferir el sync con setTimeout evita el deadlock del lock de auth de Supabase.
  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    let syncedForUserId: string | null = null;

    async function syncForUser(u: User | null) {
      if (!mounted) return;
      const uidValue = u?.id ?? null;
      if (uidValue === syncedForUserId) return;
      syncedForUserId = uidValue;

      if (!u) {
        userIdRef.current = null;
        remoteRef.current = false;
        setSession(null);
        setData((prev) => ({ ...prev, user: null }));
        return;
      }

      userIdRef.current = u.id;
      setSession((prev) => prev ?? ({} as Session));
      setData((prev) => ({ ...prev, user: userName(u) }));
      setSyncing(true);
      setSyncError(null);

      try {
        const remote = await loadFromSupabase(supabase!, u.id);
        if (!mounted) return;

        if (remote.contacts.length === 0 && remote.lists.length === 0) {
          const local = loadData();
          if (local.contacts.length > 0 || local.lists.length > 0) {
            const imported = await importLocalToSupabase(
              supabase!,
              u.id,
              local
            );
            if (!mounted) return;
            remoteRef.current = true;
            setData({ ...imported, user: userName(u) });
            saveData({ ...imported, user: userName(u) });
            return;
          }
        }

        remoteRef.current = true;
        setData({ ...remote, user: userName(u) });
        saveData({ ...remote, user: userName(u) });
      } catch (e) {
        if (!mounted) return;
        setSyncError(e instanceof Error ? e.message : 'Error al sincronizar');
        remoteRef.current = false;
      } finally {
        if (mounted) setSyncing(false);
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setTimeout(() => {
        void syncForUser(s?.user ?? null);
      }, 0);
    });

    // getSession() inicial para disparar el primer sync rápido
    supabase.auth.getSession().then(({ data: s }) => {
      setTimeout(() => {
        void syncForUser(s.session?.user ?? null);
      }, 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const persist = useCallback(
    (next: AppData) => {
      saveData(next);
      if (!supabase || !remoteRef.current || !userIdRef.current) return;
      // Fire-and-forget: la UI ya es optimista; si falla queda en consola.
      void (async () => {
        try {
          // Sync completo liviano para este MVP: upsert contactos/listas actuales.
          // Las eliminaciones puntuales se hacen en cada mutación abajo.
          await Promise.all(
            next.contacts.map((c) =>
              upsertContact(supabase, userIdRef.current!, c)
            )
          );
          await Promise.all(
            next.lists.map((l) => upsertList(supabase, userIdRef.current!, l))
          );
        } catch (e) {
          console.error('Rubrica sync error', e);
          setSyncError(e instanceof Error ? e.message : 'Error al guardar');
        }
      })();
    },
    [supabase]
  );

  // NOTA: persist() sincroniza por upsert total (simple y suficiente para MVP).
  // deleteContact/deleteList además borran remoto porque el upsert no borra.

  const addContact = useCallback<Store['addContact']>(
    (input) => {
      const contact: Contact = {
        ...input,
        id: supabase && userIdRef.current ? crypto.randomUUID() : uid(),
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const next = { ...prev, contacts: [...prev.contacts, contact] };
        persist(next);
        return next;
      });
      return contact;
    },
    [supabase, persist]
  );

  const updateContact = useCallback<Store['updateContact']>(
    (id, input) => {
      setData((prev) => {
        const next = {
          ...prev,
          contacts: prev.contacts.map((c) =>
            c.id === id ? { ...c, ...input } : c
          ),
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const deleteContact = useCallback<Store['deleteContact']>(
    (id) => {
      setData((prev) => {
        const next = {
          ...prev,
          contacts: prev.contacts.filter((c) => c.id !== id),
          lists: prev.lists.map((l) => ({
            ...l,
            contactIds: l.contactIds.filter((cid) => cid !== id),
          })),
        };
        persist(next);
        return next;
      });
      if (supabase && remoteRef.current && userIdRef.current) {
        void deleteContactRemote(supabase, userIdRef.current, id).catch((e) =>
          console.error('Rubrica deleteContact error', e)
        );
      }
    },
    [supabase, persist]
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      setData((prev) => {
        const next = {
          ...prev,
          contacts: prev.contacts.map((c) =>
            c.id === id ? { ...c, favorite: !c.favorite } : c
          ),
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const addList = useCallback<Store['addList']>(
    (name, description) => {
      const list: ContactList = {
        id: supabase && userIdRef.current ? crypto.randomUUID() : uid(),
        name,
        description,
        contactIds: [],
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const next = { ...prev, lists: [...prev.lists, list] };
        persist(next);
        return next;
      });
      return list;
    },
    [supabase, persist]
  );

  const deleteList = useCallback<Store['deleteList']>(
    (id) => {
      setData((prev) => {
        const next = {
          ...prev,
          lists: prev.lists.filter((l) => l.id !== id),
        };
        persist(next);
        return next;
      });
      if (supabase && remoteRef.current && userIdRef.current) {
        void deleteListRemote(supabase, userIdRef.current, id).catch((e) =>
          console.error('Rubrica deleteList error', e)
        );
      }
    },
    [supabase, persist]
  );

  const toggleListMember = useCallback<Store['toggleListMember']>(
    (listId, contactId) => {
      let presentAfter = false;
      setData((prev) => {
        const next = {
          ...prev,
          lists: prev.lists.map((l) => {
            if (l.id !== listId) return l;
            const has = l.contactIds.includes(contactId);
            presentAfter = !has;
            return {
              ...l,
              contactIds: has
                ? l.contactIds.filter((id) => id !== contactId)
                : [...l.contactIds, contactId],
            };
          }),
        };
        persist(next);
        return next;
      });
      if (supabase && remoteRef.current) {
        void setListMemberRemote(
          supabase,
          listId,
          contactId,
          presentAfter
        ).catch((e) => console.error('Rubrica toggleListMember error', e));
      }
    },
    [supabase, persist]
  );

  const setUser = useCallback<Store['setUser']>((user) => {
    setData((prev) => {
      const next = { ...prev, user };
      saveData(next);
      return next;
    });
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    userIdRef.current = null;
    remoteRef.current = false;
    setSession(null);
    setData((prev) => {
      const next = { ...prev, user: null };
      saveData(next);
      return next;
    });
  }, [supabase]);

  void session;

  const value = useMemo<Store>(
    () => ({
      ...data,
      addContact,
      updateContact,
      deleteContact,
      toggleFavorite,
      addList,
      deleteList,
      toggleListMember,
      setUser,
      signOut,
      configured,
      syncing,
      syncError,
    }),
    [
      data,
      addContact,
      updateContact,
      deleteContact,
      toggleFavorite,
      addList,
      deleteList,
      toggleListMember,
      setUser,
      signOut,
      configured,
      syncing,
      syncError,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}
