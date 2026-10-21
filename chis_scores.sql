-- Chis! (acaramelados) · ranking do reto do día · proxecto xogos · prefixo chis_
create table if not exists public.chis_scores (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  dia date not null,
  nome text not null check (char_length(nome) between 1 and 16),
  avatar int not null default 0 check (avatar between 0 and 200),
  puntos int not null check (puntos between 0 and 400),
  caramelos int not null default 0 check (caramelos between 0 and 300),
  avisos int not null default 0 check (avisos between 0 and 5),
  expulsado boolean not null default false
);

create index if not exists chis_scores_dia_puntos on public.chis_scores (dia, puntos desc);
create index if not exists chis_scores_puntos on public.chis_scores (puntos desc);

alter table public.chis_scores enable row level security;

drop policy if exists "chis ler" on public.chis_scores;
create policy "chis ler" on public.chis_scores
  for select to anon, authenticated using (true);

drop policy if exists "chis engadir" on public.chis_scores;
create policy "chis engadir" on public.chis_scores
  for insert to anon, authenticated
  with check (dia between current_date - 1 and current_date + 1);

grant select, insert on public.chis_scores to anon, authenticated;
