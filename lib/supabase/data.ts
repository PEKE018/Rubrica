'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AppData,
  ArtistProfile,
  Contact,
  ContactList,
  Database,
} from '../data';

type Client = SupabaseClient<Database>;

function toContact(
  row: Database['public']['Tables']['contacts']['Row']
): Contact {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    company: row.company,
    role: row.role,
    notes: row.notes,
    favorite: row.favorite,
    createdAt: row.created_at,
    photoPath: row.photo_path ?? null,
  };
}

function contactRow(
  userId: string,
  input: Omit<Contact, 'id' | 'createdAt'>,
  id?: string
) {
  return {
    id,
    user_id: userId,
    first_name: input.firstName,
    last_name: input.lastName,
    email: input.email,
    phone: input.phone,
    company: input.company,
    role: input.role,
    notes: input.notes,
    favorite: input.favorite,
    photo_path: input.photoPath,
  };
}

export async function loadFromSupabase(
  supabase: Client,
  userId: string
): Promise<AppData> {
  const [cRes, lRes, mRes] = await Promise.all([
    supabase.from('contacts').select('*').eq('user_id', userId),
    supabase.from('lists').select('*').eq('user_id', userId),
    supabase.from('list_members').select('*'),
  ]);

  if (cRes.error || lRes.error || mRes.error) {
    throw new Error(
      cRes.error?.message ??
        lRes.error?.message ??
        mRes.error?.message ??
        'Error Supabase'
    );
  }

  const contacts = (cRes.data ?? []).map(toContact);

  const membersByList = new Map<string, string[]>();
  for (const m of mRes.data ?? []) {
    const arr = membersByList.get(m.list_id) ?? [];
    arr.push(m.contact_id);
    membersByList.set(m.list_id, arr);
  }

  const lists: ContactList[] = (lRes.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    contactIds: membersByList.get(row.id) ?? [],
    createdAt: row.created_at,
  }));

  return { contacts, lists, user: null };
}

export async function upsertContact(
  supabase: Client,
  userId: string,
  contact: Contact
) {
  const row = contactRow(
    userId,
    {
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phone: contact.phone,
      company: contact.company,
      role: contact.role,
      notes: contact.notes,
      favorite: contact.favorite,
      photoPath: contact.photoPath,
    },
    contact.id
  );
  const { error } = await supabase.from('contacts').upsert(row);
  if (error) throw error;
}

export async function deleteContactRemote(
  supabase: Client,
  userId: string,
  id: string
) {
  const { error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function upsertList(
  supabase: Client,
  userId: string,
  list: ContactList
) {
  const { error } = await supabase.from('lists').upsert({
    id: list.id,
    user_id: userId,
    name: list.name,
    description: list.description,
  });
  if (error) throw error;

  // Re-sync members: delete all then insert current set
  const { error: delErr } = await supabase
    .from('list_members')
    .delete()
    .eq('list_id', list.id);
  if (delErr) throw delErr;

  if (list.contactIds.length > 0) {
    const { error: insErr } = await supabase.from('list_members').insert(
      list.contactIds.map((contactId) => ({
        list_id: list.id,
        contact_id: contactId,
      }))
    );
    if (insErr) throw insErr;
  }
}

export async function deleteListRemote(
  supabase: Client,
  userId: string,
  id: string
) {
  const { error } = await supabase
    .from('lists')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function setListMemberRemote(
  supabase: Client,
  listId: string,
  contactId: string,
  present: boolean
) {
  if (present) {
    const { error } = await supabase.from('list_members').insert({
      list_id: listId,
      contact_id: contactId,
    });
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('list_members')
      .delete()
      .eq('list_id', listId)
      .eq('contact_id', contactId);
    if (error) throw error;
  }
}

export async function importLocalToSupabase(
  supabase: Client,
  userId: string,
  local: AppData
): Promise<AppData> {
  const newId = () => crypto.randomUUID();
  const contactIdMap = new Map<string, string>();

  const contacts: Contact[] = [];
  for (const c of local.contacts) {
    const nid = newId();
    contactIdMap.set(c.id, nid);
    contacts.push({ ...c, id: nid });
  }

  for (const c of contacts) {
    await upsertContact(supabase, userId, c);
  }

  const lists: ContactList[] = [];
  for (const l of local.lists) {
    const nid = newId();
    const remapped: ContactList = {
      id: nid,
      name: l.name,
      description: l.description,
      createdAt: l.createdAt,
      contactIds: l.contactIds
        .map((cid) => contactIdMap.get(cid))
        .filter((v): v is string => Boolean(v)),
    };
    lists.push(remapped);
    await upsertList(supabase, userId, remapped);
  }

  return { contacts, lists, user: null };
}

export async function loadProfile(
  supabase: Client,
  userId: string
): Promise<ArtistProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    artistName: data.artist_name,
    artType: data.art_type,
    profession: data.profession,
    bio: data.bio,
  };
}

export async function upsertProfile(
  supabase: Client,
  userId: string,
  profile: ArtistProfile
) {
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    artist_name: profile.artistName,
    art_type: profile.artType,
    profession: profile.profession,
    bio: profile.bio,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}
