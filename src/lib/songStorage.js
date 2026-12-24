import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { supabase } from './supabase';

const BUCKET = 'songs';
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const AUDIO_TYPES = {
  aac: 'audio/aac',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
};

function safeFileName(name) {
  const cleanName = name.trim().replace(/[\\/]+/g, '_').replace(/[^\w.-]+/g, '_');
  if (!cleanName || cleanName.startsWith('.')) {
    throw new Error('Choose an audio file with a valid filename.');
  }
  const extension = cleanName.split('.').pop().toLowerCase();
  if (!AUDIO_TYPES[extension]) {
    throw new Error('Choose an MP3, M4A, WAV, AAC, OGG, or FLAC audio file.');
  }
  return { name: cleanName, contentType: AUDIO_TYPES[extension] };
}

export async function uploadUserSong(userId, asset, details) {
  if (!userId) throw new Error('Sign in before uploading a song.');
  const { name, contentType } = safeFileName(asset.name);
  let body;

  if (Platform.OS === 'web') {
    body = asset.file;
    if (!body) throw new Error('The selected file could not be read by the browser.');
  } else {
    body = new File(asset.uri);
  }
  if (!body.size) throw new Error('The selected audio file is empty.');
  if (body.size > MAX_FILE_SIZE) throw new Error('Audio files must be 50 MB or smaller.');

  const path = `${userId}/${Date.now()}-${name}`;
  const bucket = supabase.storage.from(BUCKET);
  const { error: uploadError } = await bucket.upload(path, body, {
    contentType,
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const { error: metadataError } = await supabase.from('song_metadata').insert({
    object_path: path,
    owner_id: userId,
    title: details.title,
    artist: details.artist,
    album: details.album || '',
    genre: details.genre,
    year: details.year,
  });
  if (metadataError) {
    const { error: cleanupError } = await bucket.remove([path]);
    if (cleanupError) {
      throw new Error(`Could not save song details: ${metadataError.message}. Audio cleanup also failed: ${cleanupError.message}`);
    }
    throw metadataError;
  }
}

export async function updateSongDetails(userId, path, details) {
  if (!userId || path.split('/')[0] !== userId) {
    throw new Error('You can only edit details for your own uploaded songs.');
  }

  const { error } = await supabase.from('song_metadata').upsert({
    object_path: path,
    owner_id: userId,
    title: details.title,
    artist: details.artist,
    album: details.album || '',
    genre: details.genre,
    year: details.year,
  }, { onConflict: 'object_path' });
  if (error) throw error;
}

export async function listSharedSongs() {
  const bucket = supabase.storage.from(BUCKET);
  const { data: folders, error: folderError } = await bucket.list('', {
    limit: 1000,
    sortBy: { column: 'name', order: 'asc' },
  });
  if (folderError) throw folderError;

  const userFolders = (folders ?? []).filter((item) => !item.id && item.name);
  const songsByFolder = await Promise.all(userFolders.map(async (folder) => {
    const { data, error } = await bucket.list(folder.name, {
      limit: 1000,
      sortBy: { column: 'name', order: 'asc' },
    });
    if (error) throw error;
    return (data ?? [])
      .filter((item) => item.id && AUDIO_TYPES[item.name.split('.').pop()?.toLowerCase()])
      .map((item) => ({
        name: item.name,
        path: `${folder.name}/${item.name}`,
        contentType: item.metadata?.mimetype || AUDIO_TYPES[item.name.split('.').pop().toLowerCase()],
      }));
  }));

  const files = songsByFolder.flat();
  const metadataByPath = new Map();
  const paths = files.map((file) => file.path);
  for (let offset = 0; offset < paths.length; offset += 100) {
    const { data, error } = await supabase
      .from('song_metadata')
      .select('object_path, title, artist, album, genre, year')
      .in('object_path', paths.slice(offset, offset + 100));
    if (error) throw error;
    for (const metadata of data ?? []) metadataByPath.set(metadata.object_path, metadata);
  }

  return files.map((file) => {
    const details = metadataByPath.get(file.path);
    return {
      ...file,
      id: `cloud-${file.path.replace(/\//g, '--').replace(/[^\w.-]/g, '_')}`,
      title: details?.title || file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
      artist: details?.artist || 'Community upload',
      album: details?.album || 'Cloud songs',
      genre: details?.genre || 'Cloud',
      year: details?.year || '',
      isCloudTrack: true,
      audioAsset: bucket.getPublicUrl(file.path).data.publicUrl,
    };
  }).sort((a, b) => a.title.localeCompare(b.title));
}

export async function createSongPlaybackUrl(path) {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function downloadSong(song) {
  const publicUrl = await createSongPlaybackUrl(song.path);
  const { name } = safeFileName(song.name);

  if (Platform.OS === 'web') {
    const url = new URL(publicUrl);
    url.searchParams.set('download', name);
    const link = document.createElement('a');
    link.href = url.toString();
    link.download = name;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }

  const destination = new File(Paths.cache, `${Date.now()}-${name}`);
  const file = await File.downloadFileAsync(publicUrl, destination);
  const available = await Sharing.isAvailableAsync();
  if (!available) throw new Error('File download finished, but sharing is not available on this device.');
  await Sharing.shareAsync(file.uri, { mimeType: song.contentType });
}
