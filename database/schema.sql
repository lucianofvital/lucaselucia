-- Esqueleto opcional para um projeto Supabase. Execute em ambiente de testes.
begin;
create table public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  starts_at timestamptz not null
);
create table public.wedding_invites (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  token_hash bytea not null unique,
  display_name text not null,
  guest_limit smallint not null check (guest_limit between 0 and 12)
);
create table public.wedding_rsvp (
  invite_id uuid primary key references public.wedding_invites(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 100),
  present boolean not null,
  guest_count smallint not null check (guest_count between 0 and 12 and (present or guest_count = 0)),
  diet text check (char_length(diet) <= 240),
  message text check (char_length(message) <= 400),
  updated_at timestamptz not null default now()
);
create table public.wedding_content (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  kind text not null check (kind in ('photo','note')),
  author text not null check (char_length(author) between 1 and 70),
  caption text check (char_length(caption) <= 500),
  object_key text unique,
  private boolean not null default false,
  state text not null default 'pending' check (state in ('pending','approved','hidden')),
  created_at timestamptz not null default now(),
  check ((kind = 'photo') = (object_key is not null))
);
alter table public.wedding_events enable row level security;
alter table public.wedding_invites enable row level security;
alter table public.wedding_rsvp enable row level security;
alter table public.wedding_content enable row level security;
revoke all on public.wedding_events,public.wedding_invites,public.wedding_rsvp,public.wedding_content from anon,authenticated;
grant select on public.wedding_events,public.wedding_invites,public.wedding_rsvp,public.wedding_content to authenticated;
create policy event_owner on public.wedding_events for select to authenticated using (owner_id = (select auth.uid()));
create policy invite_owner on public.wedding_invites for select to authenticated using (
  exists(select 1 from public.wedding_events e where e.id = event_id and e.owner_id = (select auth.uid()))
);
create policy rsvp_owner on public.wedding_rsvp for select to authenticated using (
  exists(select 1 from public.wedding_invites i join public.wedding_events e on e.id = i.event_id where i.id = invite_id and e.owner_id = (select auth.uid()))
);
create policy content_owner on public.wedding_content for select to authenticated using (
  exists(select 1 from public.wedding_events e where e.id = event_id and e.owner_id = (select auth.uid()))
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('wedding-private','wedding-private',false,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
commit;
