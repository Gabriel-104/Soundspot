import { useCallback, useState } from 'react';
import { View, Text, TextInput, FlatList, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import SongCard from '../../src/components/SongCard';
import EmptyState from '../../src/components/EmptyState';
import { useApp } from '../../src/context/AppContext';
import { GENRES } from '../../src/data/mockData';
import { colors } from '../../src/theme';

const FILTERS = ['All', 'Favorites', ...GENRES, 'Cloud'];

export default function Library() {
  const { songs, toggleFavorite, user, isGuest, refreshCloudSongs, setError } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  useFocusEffect(useCallback(() => {
    let active = true;
    refreshCloudSongs().catch((error) => {
      if (active) setError(`Could not refresh shared songs: ${error.message}`);
    });
    return () => { active = false; };
  }, [refreshCloudSongs, setError]));

  const activeFilter = isGuest && filter === 'Favorites' ? 'All' : filter;
  const filters = isGuest ? FILTERS.filter((item) => item !== 'Favorites') : FILTERS;
  const visible = songs.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q);
    const matchesFilter = activeFilter === 'All' || (activeFilter === 'Favorites' ? s.favorite : s.genre === activeFilter);
    return matchesQuery && matchesFilter;
  });

  return (
    <View style={s.wrap}>
      <TextInput style={s.search} placeholder="Search title or artist" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} />
      <View style={{ height: 44 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filters.map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)} style={[s.chip, activeFilter === f && s.chipOn]}>
              <Text style={{ color: '#fff' }}>{f}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={visible}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <SongCard song={item} onPress={(song) => router.push(`/song/${song.id}`)} onToggleFavorite={toggleFavorite} canFavorite={Boolean(user)} />}
        ListEmptyComponent={songs.length === 0
          ? <EmptyState title="Your library is empty" message="Add songs with details from Add Song or browse local tracks." />
          : <EmptyState icon="search" title="No results" message="Try a different search or filter." />}
        contentContainerStyle={{ paddingBottom: 90 }}
      />
      {user
        ? <Pressable style={s.fab} onPress={() => router.push('/song/form')}><Ionicons name="add" size={30} color="#fff" /></Pressable>
        : <Text style={s.guestNote}>Listening as a guest. Sign in to manage your library and favorites.</Text>}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, padding: 16, backgroundColor: colors.bg },
  search: { backgroundColor: colors.card, color: colors.text, padding: 12, borderRadius: 12, marginBottom: 10 },
  chip: { paddingHorizontal: 14, height: 36, justifyContent: 'center', borderRadius: 18, backgroundColor: colors.card, marginRight: 8 },
  chipOn: { backgroundColor: colors.accent },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 58, height: 58, borderRadius: 29, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  guestNote: { color: colors.muted, paddingVertical: 12, textAlign: 'center' },
});
