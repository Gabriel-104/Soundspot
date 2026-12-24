create table public.song_metadata (
  object_path text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) > 0),
  artist text not null check (length(btrim(artist)) > 0),
  album text not null default '',
  genre text not null check (length(btrim(genre)) > 0),
  year text not null check (year ~ '^[0-9]{4}$'),
  created_at timestamptz not null default now(),
  constraint song_metadata_owner_path_check
    check (split_part(object_path, '/', 1) = owner_id::text)
);

create index song_metadata_owner_id_idx on public.song_metadata (owner_id);

alter table public.song_metadata enable row level security;

grant usage on schema public to anon, authenticated;
revoke all on table public.song_metadata from public, anon, authenticated;
grant select on table public.song_metadata to anon, authenticated;
grant insert, update on table public.song_metadata to authenticated;

create policy "Anyone can read song metadata"
  on public.song_metadata
  for select
  to anon, authenticated
  using (true);

create policy "Users can insert their own song metadata"
  on public.song_metadata
  for insert
  to authenticated
  with check (
    owner_id = (select auth.uid())
    and split_part(object_path, '/', 1) = (select auth.uid())::text
  );

create policy "Users can update their own song metadata"
  on public.song_metadata
  for update
  to authenticated
  using (
    owner_id = (select auth.uid())
    and split_part(object_path, '/', 1) = (select auth.uid())::text
  )
  with check (
    owner_id = (select auth.uid())
    and split_part(object_path, '/', 1) = (select auth.uid())::text
  );