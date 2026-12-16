export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  notes: string;
  favorite: boolean;
  createdAt: string;
  photoPath?: string | null;
};

export type Database = {
  public: {
    Tables: {
      contacts: {
        Row: {
          id: string;
          user_id: string;
          first_name: string;
          last_name: string;
          email: string;
          phone: string;
          company: string;
          role: string;
          notes: string;
          favorite: boolean;
          created_at: string;
          photo_path: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          first_name: string;
          last_name?: string;
          email?: string;
          phone?: string;
          company?: string;
          role?: string;
          notes?: string;
          favorite?: boolean;
          created_at?: string;
          photo_path?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          first_name?: string;
          last_name?: string;
          email?: string;
          phone?: string;
          company?: string;
          role?: string;
          notes?: string;
          favorite?: boolean;
          created_at?: string;
          photo_path?: string | null;
        };
        Relationships: [];
      };
      lists: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      list_members: {
        Row: {
          list_id: string;
          contact_id: string;
          created_at: string;
        };
        Insert: {
          list_id: string;
          contact_id: string;
          created_at?: string;
        };
        Update: {
          list_id?: string;
          contact_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          artist_name: string;
          art_type: string;
          profession: string;
          bio: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          artist_name?: string;
          art_type?: string;
          profession?: string;
          bio?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          artist_name?: string;
          art_type?: string;
          profession?: string;
          bio?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type ContactList = {
  id: string;
  name: string;
  description: string;
  contactIds: string[];
  createdAt: string;
};

export type AppData = {
  contacts: Contact[];
  lists: ContactList[];
  user: { name: string; email: string } | null;
};

const KEY = 'rubrica-mvp-v1';

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function seed(): AppData {
  const now = new Date().toISOString();
  const contacts: Contact[] = [
    {
      id: 'c1',
      firstName: 'Lucía',
      lastName: 'Fernández',
      email: 'lucia.fernandez@example.com',
      phone: '+54 9 11 5555 0101',
      company: 'Estudio Norte',
      role: 'Diseñadora',
      notes: 'Referente de identidad visual.',
      favorite: true,
      createdAt: now,
    },
    {
      id: 'c2',
      firstName: 'Mateo',
      lastName: 'Gómez',
      email: 'mateo.gomez@example.com',
      phone: '+54 9 11 5555 0102',
      company: 'Rubrica',
      role: 'Desarrollador',
      notes: '',
      favorite: false,
      createdAt: now,
    },
    {
      id: 'c3',
      firstName: 'Sofía',
      lastName: 'Reyes',
      email: 'sofia.reyes@example.com',
      phone: '+54 9 11 5555 0103',
      company: 'Cliente Norte',
      role: 'Coordinadora',
      notes: 'Reuniones los martes.',
      favorite: true,
      createdAt: now,
    },
    {
      id: 'c4',
      firstName: 'Tomás',
      lastName: 'Ibarra',
      email: 'tomas.ibarra@example.com',
      phone: '',
      company: '',
      role: '',
      notes: 'Contacto personal.',
      favorite: false,
      createdAt: now,
    },
    {
      id: 'c5',
      firstName: 'Valentina',
      lastName: 'Duarte',
      email: 'valentina.duarte@example.com',
      phone: '+54 9 11 5555 0105',
      company: 'Estudio Norte',
      role: 'Project Manager',
      notes: '',
      favorite: false,
      createdAt: now,
    },
  ];
  return {
    contacts,
    lists: [
      {
        id: 'l1',
        name: 'Trabajo',
        description: 'Equipo y clientes del estudio.',
        contactIds: ['c1', 'c2', 'c3', 'c5'],
        createdAt: now,
      },
      {
        id: 'l2',
        name: 'Favoritos',
        description: 'Personas que quiero tener a mano.',
        contactIds: ['c1', 'c3'],
        createdAt: now,
      },
      {
        id: 'l3',
        name: 'Familia',
        description: 'Contactos personales.',
        contactIds: ['c4'],
        createdAt: now,
      },
    ],
    user: null,
  };
}

export function loadData(): AppData {
  if (typeof window === 'undefined') return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const data = seed();
      window.localStorage.setItem(KEY, JSON.stringify(data));
      return data;
    }
    const parsed = JSON.parse(raw) as AppData;
    return {
      contacts: parsed.contacts ?? [],
      lists: parsed.lists ?? [],
      user: parsed.user ?? null,
    };
  } catch {
    return seed();
  }
}

export function saveData(data: AppData): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEY, JSON.stringify(data));
}

export type ArtistProfile = {
  artistName: string;
  artType: string;
  profession: string;
  bio: string;
};

export function fullName(contact: Contact): string {
  return `${contact.firstName} ${contact.lastName}`.trim();
}

export function initials(contact: Contact): string {
  return `${contact.firstName.charAt(0)}${contact.lastName.charAt(0)}`.toUpperCase();
}
