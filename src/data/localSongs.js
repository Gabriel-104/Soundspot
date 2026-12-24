const songFiles = require.context('../songs', false, /\.(mp3|m4a|wav)$/i);

function getSongFromFile(file) {
  const fileName = file.replace(/^\.\//, '');
  const extension = fileName.match(/\.[^.]+$/)?.[0] ?? '';
  const baseName = fileName.slice(0, -extension.length);
  const title = baseName.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const slug = baseName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return {
    id: `local-${slug}-${extension.slice(1).toLowerCase()}`,
    title,
    artist: 'Local audio',
    album: 'Local songs',
    genre: 'Local',
    year: '',
    favorite: false,
    isLocalTrack: true,
    audioAsset: songFiles(file),
  };
}

export const LOCAL_SONGS = songFiles.keys().map(getSongFromFile)
  .sort((a, b) => a.title.localeCompare(b.title));
