-- Ha¢ker's Dr@wer — Supabase schema (run once in SQL Editor)
create table if not exists public.drawer_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  shelf jsonb not null default '{}'::jsonb
    check (pg_column_size(shelf) <= 1048576),
  profile jsonb not null default '{}'::jsonb
    check (pg_column_size(profile) <= 524288),
  updated_at timestamptz not null default now()
);

alter table public.drawer_state enable row level security;
alter table public.drawer_state force row level security;

drop policy if exists "own row select" on public.drawer_state;
drop policy if exists "own row insert" on public.drawer_state;
drop policy if exists "own row update" on public.drawer_state;
drop policy if exists "own row delete" on public.drawer_state;

create policy "own row select" on public.drawer_state
  for select to authenticated using (auth.uid() = user_id);
create policy "own row insert" on public.drawer_state
  for insert to authenticated with check (auth.uid() = user_id);
create policy "own row update" on public.drawer_state
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own row delete" on public.drawer_state
  for delete to authenticated using (auth.uid() = user_id);
