import { useCallback } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../src/components/Button';
import EmptyState from '../../src/components/EmptyState';
import { useApp } from '../../src/context/AppContext';
import { colors } from '../../src/theme';

export default function SongDetails() {
  const { id } = useLocalSearchParams();
  const { songs, deleteSong, toggleFavorite, user } = useApp();
  const router = useRouter();
  const song = songs.find((x) => x.id === id);
  const player = useAudioPlayer(song?.audioAsset ?? null);
  const status = useAudioPlayerStatus(player);
  useFocusEffect(useCallback(() => () => player.pause(), [player]));

  if (!song) return <EmptyState icon="alert-circle-outline" title="Song not found" message="It may have been deleted." />;

  const confirmDelete = () =>
    Alert.alert('Delete song?', `"${song.title}" will be removed from your library.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteSong(song.id);
          router.back();
          Alert.alert('Song deleted', 'The song was removed from your library.');
        },
      },
    ]);

  return (
    <View style={s.wrap}>
      <View style={s.art}><Ionicons name="musical-notes" size={80} color="#fff" /></View>
      <Text style={s.title}>{song.title}</Text>
      <Text style={s.sub}>{song.artist}</Text>
      <Text style={s.meta}>{song.album || 'Single'} · {song.genre} · {song.year || (song.isLocalTrack ? 'Local file' : '')}</Text>
      {song.audioAsset
        ? <Button title={!status.isLoaded ? 'Loading...' : (status.playing ? 'Pause' : 'Play')} disabled={!status.isLoaded} onPress={() => status.playing ? player.pause() : player.play()} />
        : <Text style={s.meta}>No audio file is attached to this song.</Text>}
      {user && <Button title={song.favorite ? 'Remove from Favorites' : 'Add to Favorites'} variant="ghost" onPress={() => toggleFavorite(song.id)} />}
      {user && song.isCloudTrack && song.path.split('/')[0] === user.id && (
        <Button title="Edit Details" variant="ghost" onPress={() => router.push({ pathname: '/song/form', params: { id: song.id } })} />
      )}
      {user && !song.isLocalTrack && !song.isCloudTrack && (
        <>
          <Button title="Edit" variant="ghost" onPress={() => router.push({ pathname: '/song/form', params: { id: song.id } })} />
          <Button title="Delete" variant="danger" onPress={confirmDelete} />
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, padding: 20 },
  art: { height: 200, borderRadius: 20, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  title: { color: colors.text, fontSize: 26, fontWeight: '800' },
  sub: { color: colors.text, fontSize: 18, marginTop: 4 },
  meta: { color: colors.muted, marginVertical: 12 },
});
