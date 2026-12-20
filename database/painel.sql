-- Execute depois de mural.sql. A conta dos noivos é criada pelo responsável em Authentication.
begin;

create table public.convite_noivos (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.convite_noivos enable row level security;
revoke all on public.convite_noivos from public, anon, authenticated;
grant select on public.convite_noivos to authenticated;
create policy "Identificar apenas a propria conta" on public.convite_noivos
  for select to authenticated using (user_id = (select auth.uid()));

grant select, update(approved) on public.convite_recados to authenticated;
create policy "Noivos leem recados" on public.convite_recados
  for select to authenticated using (exists (select 1 from public.convite_noivos));
create policy "Noivos moderam recados" on public.convite_recados
  for update to authenticated using (exists (select 1 from public.convite_noivos))
  with check (exists (select 1 from public.convite_noivos));

create table public.convite_pix (
  id smallint primary key default 1 check (id=1),
  chave text not null default '' check (char_length(chave)<= 100),
  recebedor text not null default '' check (char_length(recebedor)<= 100),
  ativo boolean not null default false,
  check (not ativo or (char_length(btrim(chave))>=5 and char_length(btrim(recebedor))>=2))
);
alter table public.convite_pix enable row level security;
revoke all on public.convite_pix from public, anon, authenticated;
insert into public.convite_pix default values;
grant select on public.convite_pix to anon, authenticated;
grant update(chave,recebedor,ativo) on public.convite_pix to authenticated;
create policy "Visitantes veem apenas o Pix publicado" on public.convite_pix
  for select to anon using (ativo);
create policy "Noivos veem o Pix" on public.convite_pix
  for select to authenticated using (exists (select 1 from public.convite_noivos));
create policy "Noivos editam o Pix" on public.convite_pix
  for update to authenticated using (exists (select 1 from public.convite_noivos))
  with check (exists (select 1 from public.convite_noivos));
commit;
