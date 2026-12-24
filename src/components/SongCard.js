import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
// Props: song (data), onPress (open details), onToggleFavorite (callbacks live in the parent screen)
export default function SongCard({ song, onPress, onToggleFavorite, canFavorite = true }) {
  return (
    <Pressable style={s.card} onPress={() => onPress(song)}>
      <View style={s.art}><Ionicons name="musical-note" size={22} color="#fff" /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.title} numberOfLines={1}>{song.title}</Text>
        <Text style={s.sub} numberOfLines={1}>{song.artist} · {song.genre}</Text>
      </View>
      {canFavorite && (
        <Pressable onPress={() => onToggleFavorite(song.id)} hitSlop={10}>
          <Ionicons name={song.favorite ? 'heart' : 'heart-outline'} size={22} color={song.favorite ? colors.danger : colors.muted} />
        </Pressable>
      )}
    </Pressable>
  );
}
const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, padding: 12, borderRadius: 14, marginBottom: 10 },
  art: { width: 48, height: 48, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  sub: { color: colors.muted, marginTop: 2 },
});
