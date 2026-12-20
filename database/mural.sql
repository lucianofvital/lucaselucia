-- Mural exclusivo deste convite. Aplicar uma vez em um projeto Supabase autorizado.
-- Aprovação e exclusão pelo responsável no editor de tabelas do Supabase.
begin;
create table public.convite_recados (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 70),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now(),
  approved boolean not null default false
);
alter table public.convite_recados enable row level security;
revoke all on public.convite_recados from public, anon, authenticated;
grant select on public.convite_recados to anon;
grant insert(name,message) on public.convite_recados to anon;
create policy "Somente recados aprovados" on public.convite_recados for select to anon using (approved);
create policy "Enviar para moderacao" on public.convite_recados for insert to anon with check (not approved);
create index convite_mural_data on public.convite_recados(created_at desc) where approved;
commit;
