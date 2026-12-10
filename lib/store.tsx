'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { AppData, Contact, ContactList, loadData, saveData, uid } from './data';

type Store = AppData & {
  addContact: (input: Omit<Contact, 'id' | 'createdAt'>) => Contact;
  updateContact: (id: string, input: Omit<Contact, 'id' | 'createdAt'>) => void;
  deleteContact: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addList: (name: string, description: string) => ContactList;
  deleteList: (id: string) => void;
  toggleListMember: (listId: string, contactId: string) => void;
  setUser: (user: { name: string; email: string } | null) => void;
};

const StoreContext = createContext<Store | null>(null);

const empty: AppData = { contacts: [], lists: [], user: null };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => {
    if (typeof window === 'undefined') return empty;
    return loadData();
  });
  const [ready] = useState(() => typeof window !== 'undefined');

  const addContact = useCallback<Store['addContact']>((input) => {
    const contact: Contact = {
      ...input,
      id: uid(),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => {
      const next = { ...prev, contacts: [...prev.contacts, contact] };
      saveData(next);
      return next;
    });
    return contact;
  }, []);

  const updateContact = useCallback<Store['updateContact']>((id, input) => {
    setData((prev) => {
      const next = {
        ...prev,
        contacts: prev.contacts.map((c) =>
          c.id === id ? { ...c, ...input } : c
        ),
      };
      saveData(next);
      return next;
    });
  }, []);

  const deleteContact = useCallback<Store['deleteContact']>((id) => {
    setData((prev) => {
      const next = {
        ...prev,
        contacts: prev.contacts.filter((c) => c.id !== id),
        lists: prev.lists.map((l) => ({
          ...l,
          contactIds: l.contactIds.filter((cid) => cid !== id),
        })),
      };
      saveData(next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setData((prev) => {
      const next = {
        ...prev,
        contacts: prev.contacts.map((c) =>
          c.id === id ? { ...c, favorite: !c.favorite } : c
        ),
      };
      saveData(next);
      return next;
    });
  }, []);

  const addList = useCallback<Store['addList']>((name, description) => {
    const list: ContactList = {
      id: uid(),
      name,
      description,
      contactIds: [],
      createdAt: new Date().toISOString(),
    };
    setData((prev) => {
      const next = { ...prev, lists: [...prev.lists, list] };
      saveData(next);
      return next;
    });
    return list;
  }, []);

  const deleteList = useCallback<Store['deleteList']>((id) => {
    setData((prev) => {
      const next = { ...prev, lists: prev.lists.filter((l) => l.id !== id) };
      saveData(next);
      return next;
    });
  }, []);

  const toggleListMember = useCallback<Store['toggleListMember']>(
    (listId, contactId) => {
      setData((prev) => {
        const next = {
          ...prev,
          lists: prev.lists.map((l) => {
            if (l.id !== listId) return l;
            const has = l.contactIds.includes(contactId);
            return {
              ...l,
              contactIds: has
                ? l.contactIds.filter((id) => id !== contactId)
                : [...l.contactIds, contactId],
            };
          }),
        };
        saveData(next);
        return next;
      });
    },
    []
  );

  const setUser = useCallback<Store['setUser']>((user) => {
    setData((prev) => {
      const next = { ...prev, user };
      saveData(next);
      return next;
    });
  }, []);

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
    ]
  );

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <p className="font-serif text-2xl text-graphite">Cargando Rubrica…</p>
      </div>
    );
  }

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}
