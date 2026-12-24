update storage.buckets
set public = true,
    file_size_limit = 52428800,
    allowed_mime_types = array[
      'audio/aac',
      'audio/flac',
      'audio/m4a',
      'audio/mp4',
      'audio/mpeg',
      'audio/ogg',
      'audio/wav'
    ]
where id = 'songs';

drop policy if exists "Users can read own songs" on storage.objects;

create policy "Anyone can list songs"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'songs');