drop table if exists public.todos;

insert into storage.buckets (id, name, public)
values ('songs', 'songs', false)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public;

create policy "Users can read own songs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'songs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can upload own songs"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'songs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can update own songs"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'songs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'songs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete own songs"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'songs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );