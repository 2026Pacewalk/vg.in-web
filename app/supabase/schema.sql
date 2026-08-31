-- ============================================================================
-- VideoGiri — database schema
-- Run this in the Supabase SQL editor (Database > SQL Editor > New query).
-- Safe to re-run: everything is guarded with "if not exists" / "or replace".
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ============================================================================
-- ENUMS
-- ============================================================================
do $$ begin
  create type user_role      as enum ('user', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type invite_status  as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type rsvp_answer    as enum ('yes', 'no');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status   as enum ('pending', 'paid', 'failed', 'refunded');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- PROFILES  (one row per auth user)
-- ============================================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  phone       text,
  role        user_role   not null default 'user',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================================
-- TEMPLATES  (the eight invitation designs; admin-managed)
-- ============================================================================
create table if not exists public.templates (
  id          uuid primary key default uuid_generate_v4(),
  slug        text unique not null,
  name        text not null,
  style       text not null default 'Classic',
  blurb       text,
  signature   text,                                 -- what makes this design different
  price_inr   integer not null default 999,
  was_inr     integer,
  categories  text[] not null default '{}',
  card_icon   text not null default 'i-lotus',
  meta        text,
  meta_icon   text not null default 'i-clock',
  gate        text not null default 'seal',         -- lotus | curtain | petal | garland | star | phulkari | temple | line
  card        jsonb not null default '{}'::jsonb,   -- gallery-card palette + miniature layout
  demo        jsonb not null default '{}'::jsonb,   -- demo content for the public preview
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Upgrading an earlier install: the per-template look moved from loose columns
-- into card/signature, and each design now owns its own component.
alter table public.templates add column if not exists signature text;
alter table public.templates add column if not exists meta text;
alter table public.templates add column if not exists meta_icon text not null default 'i-clock';
alter table public.templates add column if not exists card jsonb not null default '{}'::jsonb;
alter table public.templates drop column if exists skin;
alter table public.templates drop column if exists seal_icon;
alter table public.templates drop column if exists story_motif;
alter table public.templates drop column if exists theme;

-- ============================================================================
-- INVITATIONS  (a couple's invitation built from a template)
-- ============================================================================
create table if not exists public.invitations (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  template_id  uuid not null references public.templates(id) on delete restrict,
  slug         text unique not null,               -- /i/<slug>
  status       invite_status not null default 'draft',
  content      jsonb not null default '{}'::jsonb, -- names, date, venue, events, gallery...
  theme        jsonb not null default '{}'::jsonb, -- per-invite palette overrides
  plan         text not null default 'signature',
  rsvp_open    boolean not null default true,
  rsvp_deadline date,
  passcode     text,                               -- optional guest passcode
  published_at timestamptz,
  expires_at   timestamptz,
  view_count   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.invitations add column if not exists passcode text;

create index if not exists invitations_user_id_idx on public.invitations(user_id);
create index if not exists invitations_slug_idx    on public.invitations(slug);
create index if not exists invitations_status_idx  on public.invitations(status);

-- ============================================================================
-- INVITE GROUPS  (guest segments — office colleagues see only the reception)
-- ============================================================================
create table if not exists public.invite_groups (
  id            uuid primary key default uuid_generate_v4(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  name          text not null,
  slug          text not null,                   -- /i/<invite>/<group>
  events        text[] not null default '{}',    -- ceremony names; empty = all
  note          text,
  created_at    timestamptz not null default now(),
  unique (invitation_id, slug)
);

create index if not exists invite_groups_invitation_idx on public.invite_groups(invitation_id);

-- ============================================================================
-- RSVPS  (guest responses; anyone may insert on a published invitation)
-- ============================================================================
create table if not exists public.rsvps (
  id            uuid primary key default uuid_generate_v4(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  group_id      uuid references public.invite_groups(id) on delete set null,
  name          text not null,
  phone         text,
  email         text,
  attending     rsvp_answer not null default 'yes',
  guests        integer not null default 1 check (guests between 0 and 50),
  events        text[] not null default '{}',
  message       text,
  is_public     boolean not null default false,   -- shown on the wishes wall
  created_at    timestamptz not null default now()
);

alter table public.rsvps add column if not exists group_id uuid references public.invite_groups(id) on delete set null;
alter table public.rsvps add column if not exists is_public boolean not null default false;

create index if not exists rsvps_invitation_id_idx on public.rsvps(invitation_id);
create index if not exists rsvps_created_at_idx    on public.rsvps(created_at desc);

-- ============================================================================
-- ORDERS  (payment records; Razorpay wired in a later pass)
-- ============================================================================
create table if not exists public.orders (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  invitation_id uuid references public.invitations(id) on delete set null,
  plan          text not null,
  amount_inr    integer not null,
  status        order_status not null default 'pending',
  provider      text not null default 'razorpay',
  provider_ref  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists orders_status_idx  on public.orders(status);

-- ============================================================================
-- HELPERS
-- ============================================================================

-- Is the calling user an admin? SECURITY DEFINER so it can read profiles
-- without tripping the profiles RLS policy (which would recurse).
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Keep updated_at honest.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

do $$ begin
  create trigger profiles_touch    before update on public.profiles
    for each row execute function public.touch_updated_at();
exception when duplicate_object then null; end $$;
do $$ begin
  create trigger templates_touch   before update on public.templates
    for each row execute function public.touch_updated_at();
exception when duplicate_object then null; end $$;
do $$ begin
  create trigger invitations_touch before update on public.invitations
    for each row execute function public.touch_updated_at();
exception when duplicate_object then null; end $$;
do $$ begin
  create trigger orders_touch      before update on public.orders
    for each row execute function public.touch_updated_at();
exception when duplicate_object then null; end $$;

-- Create a profile row automatically whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Count a view without granting guests write access to the whole row.
create or replace function public.increment_view(invite_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.invitations
     set view_count = view_count + 1
   where slug = invite_slug and status = 'published';
$$;


-- ---------------------------------------------------------------------------
-- enquiries — contact-form leads
-- ---------------------------------------------------------------------------
create table if not exists public.enquiries (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  phone         text not null,
  email         text,
  wedding_date  text,
  template      text,
  plan          text,
  message       text,
  status        text not null default 'new'
                check (status in ('new', 'contacted', 'won', 'lost')),
  notes         text,
  source        text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.enquiries enable row level security;

create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx  on public.enquiries (status);


-- ---------------------------------------------------------------------------
-- music_tracks — the studio-curated background music library
-- ---------------------------------------------------------------------------
create table if not exists public.music_tracks (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  credit      text,
  url         text not null,
  duration    integer not null default 0,
  mood        text,
  collection  text,
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.music_tracks enable row level security;

create index if not exists music_tracks_order_idx on public.music_tracks (sort_order, created_at);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.profiles    enable row level security;
alter table public.templates   enable row level security;
alter table public.invitations enable row level security;
alter table public.invite_groups enable row level security;
alter table public.rsvps       enable row level security;
alter table public.orders      enable row level security;

-- ---------- profiles ----------
drop policy if exists "profiles read own"    on public.profiles;
create policy "profiles read own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles update own"  on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles insert own"  on public.profiles;
create policy "profiles insert own" on public.profiles
  for insert with check (auth.uid() = id);

-- ---------- templates ----------
drop policy if exists "templates public read" on public.templates;
create policy "templates public read" on public.templates
  for select using (is_active or public.is_admin());

drop policy if exists "templates admin write" on public.templates;
create policy "templates admin write" on public.templates
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- invitations ----------
drop policy if exists "invitations owner read" on public.invitations;
create policy "invitations owner read" on public.invitations
  for select using (
    auth.uid() = user_id
    or status = 'published'          -- guests can open a published invitation
    or public.is_admin()
  );

drop policy if exists "invitations owner write" on public.invitations;
create policy "invitations owner write" on public.invitations
  for insert with check (auth.uid() = user_id);

drop policy if exists "invitations owner update" on public.invitations;
create policy "invitations owner update" on public.invitations
  for update using (auth.uid() = user_id or public.is_admin());

drop policy if exists "invitations owner delete" on public.invitations;
create policy "invitations owner delete" on public.invitations
  for delete using (auth.uid() = user_id or public.is_admin());

-- ---------- invite groups ----------
-- Readable whenever the parent invitation is readable, so a guest can open
-- their own segment link; writable only by the owner.
drop policy if exists "groups read" on public.invite_groups;
create policy "groups read" on public.invite_groups
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id
        and (i.user_id = auth.uid() or i.status = 'published')
    )
    or public.is_admin()
  );

drop policy if exists "groups owner write" on public.invite_groups;
create policy "groups owner write" on public.invite_groups
  for all using (
    exists (select 1 from public.invitations i where i.id = invitation_id and i.user_id = auth.uid())
    or public.is_admin()
  ) with check (
    exists (select 1 from public.invitations i where i.id = invitation_id and i.user_id = auth.uid())
    or public.is_admin()
  );

-- ---------- rsvps ----------
-- Guests are anonymous, so inserts are open, but only for invitations that are
-- actually published and still accepting responses.
drop policy if exists "rsvps public insert" on public.rsvps;
create policy "rsvps public insert" on public.rsvps
  for insert with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id
        and i.status = 'published'
        and i.rsvp_open
    )
  );

drop policy if exists "rsvps public wishes" on public.rsvps;
create policy "rsvps public wishes" on public.rsvps
  for select using (
    is_public and exists (
      select 1 from public.invitations i
      where i.id = invitation_id and i.status = 'published'
    )
  );

drop policy if exists "rsvps owner read" on public.rsvps;
create policy "rsvps owner read" on public.rsvps
  for select using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and i.user_id = auth.uid()
    )
    or public.is_admin()
  );

drop policy if exists "rsvps owner delete" on public.rsvps;
create policy "rsvps owner delete" on public.rsvps
  for delete using (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_id and i.user_id = auth.uid()
    )
    or public.is_admin()
  );

-- ---------- music tracks ----------
-- Every couple browses the library, so reading is open to all; curating it is
-- the studio's job. Retired tracks stay readable because invitations that
-- already chose one must keep playing.
drop policy if exists "music readable" on public.music_tracks;
create policy "music readable" on public.music_tracks
  for select using (true);

drop policy if exists "music admin write" on public.music_tracks;
create policy "music admin write" on public.music_tracks
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- enquiries ----------
-- A sales lead from the public contact form. Anyone may leave one; only the
-- studio may read them back. Note the deliberate asymmetry: without the
-- insert policy the form would silently fail for logged-out visitors, which
-- is almost everyone who fills it in.
drop policy if exists "enquiries public insert" on public.enquiries;
create policy "enquiries public insert" on public.enquiries
  for insert with check (true);

drop policy if exists "enquiries admin read" on public.enquiries;
create policy "enquiries admin read" on public.enquiries
  for select using (public.is_admin());

drop policy if exists "enquiries admin update" on public.enquiries;
create policy "enquiries admin update" on public.enquiries
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "enquiries admin delete" on public.enquiries;
create policy "enquiries admin delete" on public.enquiries
  for delete using (public.is_admin());

-- ---------- orders ----------
drop policy if exists "orders owner read" on public.orders;
create policy "orders owner read" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "orders owner insert" on public.orders;
create policy "orders owner insert" on public.orders
  for insert with check (auth.uid() = user_id);

drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- STORAGE  (couple photographs)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('invite-photos', 'invite-photos', true)
on conflict (id) do nothing;

drop policy if exists "invite photos public read" on storage.objects;
create policy "invite photos public read" on storage.objects
  for select using (bucket_id = 'invite-photos');

-- Each user may only write inside a folder named after their own user id.
drop policy if exists "invite photos owner write" on storage.objects;
create policy "invite photos owner write" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'invite-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "invite photos owner delete" on storage.objects;
create policy "invite photos owner delete" on storage.objects
  for delete to authenticated using (
    bucket_id = 'invite-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- MAKE YOURSELF AN ADMIN
-- After signing up through the app, run this once with your email:
--
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('invite-audio', 'invite-audio', true)
on conflict (id) do nothing;

drop policy if exists "audio public read" on storage.objects;
create policy "audio public read" on storage.objects
  for select using (bucket_id = 'invite-audio');

drop policy if exists "audio admin write" on storage.objects;
create policy "audio admin write" on storage.objects
  for insert with check (bucket_id = 'invite-audio' and public.is_admin());
