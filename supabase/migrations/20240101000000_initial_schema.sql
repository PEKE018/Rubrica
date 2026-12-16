-- Supabase rubrica: schema inicial para contactos y listas con RLS

create extension if not exists "pgcrypto";

-- Tabla de contactos
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null default '',
  email text not null default '',
  phone text not null default '',
  company text not null default '',
  role text not null default '',
  notes text not null default '',
  favorite boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists contacts_user_id_idx on public.contacts(user_id);
create index if not exists contacts_email_idx on public.contacts(email);

-- Tabla de listas
create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists lists_user_id_idx on public.lists(user_id);

-- Tabla intermedia: miembros de listas
create table if not exists public.list_members (
  list_id uuid not null references public.lists(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (list_id, contact_id)
);

create index if not exists list_members_contact_id_idx on public.list_members(contact_id);

-- Row Level Security (RLS) — cada usuario solo ve/modifica sus propios datos
alter table public.contacts enable row level security;
alter table public.lists enable row level security;
alter table public.list_members enable row level security;

grant select, insert, update, delete on public.contacts to authenticated;
grant select, insert, update, delete on public.lists to authenticated;
grant select, insert, update, delete on public.list_members to authenticated;

-- Contacts: CRUD solo si user_id = auth.uid()
create policy "contacts_select_own" on public.contacts for select to authenticated using (auth.uid() = user_id);
create policy "contacts_insert_own" on public.contacts for insert to authenticated with check (auth.uid() = user_id);
create policy "contacts_update_own" on public.contacts for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "contacts_delete_own" on public.contacts for delete to authenticated using (auth.uid() = user_id);

-- Lists: CRUD solo si user_id = auth.uid()
create policy "lists_select_own" on public.lists for select to authenticated using (auth.uid() = user_id);
create policy "lists_insert_own" on public.lists for insert to authenticated with check (auth.uid() = user_id);
create policy "lists_update_own" on public.lists for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "lists_delete_own" on public.lists for delete to authenticated using (auth.uid() = user_id);

-- List members: acceso si el usuario es dueño de la lista (y del contacto)
create policy "list_members_select_own" on public.list_members for select to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.user_id = auth.uid()));

create policy "list_members_insert_own" on public.list_members for insert to authenticated
  with check (exists (select 1 from public.lists l where l.id = list_id and l.user_id = auth.uid()));

create policy "list_members_update_own" on public.list_members for update to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.user_id = auth.uid()))
  with check (exists (select 1 from public.lists l where l.id = list_id and l.user_id = auth.uid()));

create policy "list_members_delete_own" on public.list_members for delete to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.user_id = auth.uid()));
