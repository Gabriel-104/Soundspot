import { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Platform } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../src/components/Button';
import { LOCAL_SONGS } from '../../src/data/localSongs';
import { useApp } from '../../src/context/AppContext';
import { createSongPlaybackUrl, downloadSong } from '../../src/lib/songStorage';
import { colors } from '../../src/theme';

export default function Identify() {
  const { addHistory, user, isGuest, cloudSongs, cloudSongsLoading, refreshCloudSongs } = useApp();
  const [activeTrack, setActiveTrack] = useState(null);
  const [result, setResult] = useState(null);
  const [storageBusy, setStorageBusy] = useState(false);
  const [storageMessage, setStorageMessage] = useState('');
  const [storageError, setStorageError] = useState(false);
  const player = useAudioPlayer(activeTrack?.audioAsset ?? null);
  const status = useAudioPlayerStatus(player);
  const router = useRouter();

  useFocusEffect(useCallback(() => {
    let active = true;
    player.pause();
    setStorageMessage('');
    setStorageError(false);
    refreshCloudSongs()
      .catch((error) => {
        if (!active) return;
        setStorageMessage(error.message || 'Could not load uploaded songs.');
        setStorageError(true);
      });
    return () => {
      active = false;
      player.pause();
    };
  }, [player, refreshCloudSongs]));

  const handlePlayUploaded = async (song) => {
    setStorageBusy(true);
    setStorageMessage('');
    setStorageError(false);
    try {
      const audioAsset = await createSongPlaybackUrl(song.path);
      setActiveTrack({
        title: song.title,
        artist: song.artist,
        audioAsset,
      });
      setResult(null);
    } catch (error) {
      setStorageMessage(error.message || 'Could not play this song.');
      setStorageError(true);
    } finally {
      setStorageBusy(false);
    }
  };

  const handleDownload = async (song) => {
    setStorageBusy(true);
    setStorageMessage('');
    setStorageError(false);
    try {
      await downloadSong(song);
      if (Platform.OS !== 'web') setStorageMessage('Download ready to save or share.');
    } catch (error) {
      setStorageMessage(error.message || 'Could not download this song.');
      setStorageError(true);
    } finally {
      setStorageBusy(false);
    }
  };

  const handleIdentify = (track) => {
    player.pause();
    const match = {
      id: track.id,
      title: track.title,
      artist: track.artist,
      album: track.album,
      genre: track.genre,
      year: track.year,
    };
    setResult(match);
    if (!isGuest) addHistory(match);
  };

  const handlePlayback = () => {
    if (!activeTrack || !status.isLoaded) return;
    if (status.playing) player.pause();
    else player.play();
  };

  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <View style={s.heading}>
        <Text style={s.title}>Identify local tracks</Text>
        <Text style={s.hint}>Browse and play audio files bundled in src/songs.</Text>
      </View>

      {activeTrack && (
        <View style={s.player}>
          <View style={s.trackInfo}>
            <Ionicons name="musical-note" size={22} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={s.trackTitle}>{activeTrack.title}</Text>
              <Text style={s.trackArtist}>{activeTrack.artist}</Text>
            </View>
          </View>
          <Pressable onPress={handlePlayback} disabled={!status.isLoaded} style={s.playButton}>
            <Ionicons name={status.playing ? 'pause' : 'play'} size={22} color="#fff" />
            <Text style={s.buttonText}>{status.isLoaded ? (status.playing ? 'Pause' : 'Play') : 'Loading...'}</Text>
          </Pressable>
        </View>
      )}

      {LOCAL_SONGS.length === 0 ? (
        <Text style={s.empty}>Add MP3, M4A, or WAV files to src/songs to see them here.</Text>
      ) : LOCAL_SONGS.map((track) => (
        <View key={track.id} style={s.card}>
          <Pressable style={s.trackInfo} onPress={() => { setActiveTrack(track); setResult(null); }}>
            <View style={s.art}><Ionicons name="musical-note" size={22} color="#fff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.trackTitle}>{track.title}</Text>
              <Text style={s.trackArtist}>{track.artist}</Text>
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => handleIdentify(track)} style={s.matchButton}>
            <Ionicons name="scan" size={18} color="#fff" />
            <Text style={s.buttonText}>Identify</Text>
          </Pressable>
        </View>
      ))}

      <View style={s.storageHeading}>
        <Text style={s.title}>Cloud songs</Text>
        <Text style={s.hint}>Anyone can listen. Add a song with its details from the Add Song page.</Text>
      </View>
      {user ? <Button title="Add a song with details" onPress={() => router.push('/song/form')} /> : null}
      {storageMessage ? <Text style={[s.storageMessage, storageError && s.storageError]}>{storageMessage}</Text> : null}
      {cloudSongsLoading ? (
        <Text style={s.empty}>Loading cloud songs...</Text>
      ) : cloudSongs.length === 0 ? (
        <Text style={s.empty}>{user ? 'No shared songs yet. Add one from the Add Song page.' : 'No cloud songs have been uploaded yet.'}</Text>
      ) : cloudSongs.map((song) => (
        <View key={song.path} style={s.card}>
          <Pressable style={s.trackInfo} onPress={() => handlePlayUploaded(song)} disabled={storageBusy}>
            <View style={s.art}><Ionicons name="cloud" size={22} color="#fff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.trackTitle}>{song.title}</Text>
              <Text style={s.trackArtist}>{song.artist}</Text>
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => handleDownload(song)} disabled={storageBusy} style={s.matchButton}>
            <Ionicons name="download" size={18} color="#fff" />
            <Text style={s.buttonText}>Download</Text>
          </Pressable>
        </View>
      ))}

      <Text style={s.note}>Local matching only identifies bundled files. Recognizing music playing nearby needs a separate audio-recognition service.</Text>

      {result && (
        <View style={s.result}>
          <Text style={s.found}>Local match found</Text>
          <Text style={s.resultTitle}>{result.title}</Text>
          <Text style={s.trackArtist}>{result.artist}</Text>
          <Text style={s.libraryNote}>This track is available in your library.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, backgroundColor: colors.bg },
  heading: { marginBottom: 18 },
  storageHeading: { marginTop: 22, marginBottom: 12 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  hint: { color: colors.muted, marginTop: 6 },
  player: { backgroundColor: colors.card, borderRadius: 16, padding: 14, marginBottom: 14, gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 14, padding: 12, marginBottom: 10, gap: 10 },
  trackInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: { width: 44, height: 44, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  trackTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  trackArtist: { color: colors.muted, marginTop: 3 },
  playButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, gap: 7 },
  matchButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, gap: 6 },
  buttonText: { color: '#fff', fontWeight: '700' },
  empty: { color: colors.muted, backgroundColor: colors.card, borderRadius: 14, padding: 16 },
  note: { color: colors.muted, fontSize: 13, lineHeight: 19, marginVertical: 12 },
  storageMessage: { color: colors.ok, marginVertical: 8 },
  storageError: { color: colors.danger },
  result: { width: '100%', backgroundColor: colors.card, borderRadius: 16, padding: 18, marginTop: 10 },
  found: { color: colors.ok, fontWeight: '700' },
  resultTitle: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 4 },
  libraryNote: { color: colors.ok, fontWeight: '600', marginTop: 10 },
});
