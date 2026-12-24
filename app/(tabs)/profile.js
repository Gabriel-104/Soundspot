import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Button from '../../src/components/Button';
import EmptyState from '../../src/components/EmptyState';
import { useApp } from '../../src/context/AppContext';
import { supabase } from '../../src/lib/supabase';
import { colors } from '../../src/theme';

export default function Profile() {
  const { user, setUser, history, songs } = useApp();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.replace('/login');
  };
  return (
    <View style={s.wrap}>
      <Text style={s.name}>{user?.name}</Text>
      <Text style={s.sub}>{user?.email} · {songs.length} songs</Text>
      <Text style={s.h}>Recently identified</Text>
      <FlatList
        data={history}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Text style={s.title}>{item.title}</Text>
            <Text style={s.sub}>{item.artist} · {new Date(item.date).toLocaleDateString()}</Text>
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="mic-outline" title="Nothing identified yet" message="Use the Identify tab to find a song." />}
      />
      <Button title="Log Out" variant="danger" onPress={handleLogout} />
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, padding: 16, backgroundColor: colors.bg },
  name: { color: colors.text, fontSize: 24, fontWeight: '800' },
  sub: { color: colors.muted, marginTop: 2 },
  h: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  row: { backgroundColor: colors.card, padding: 12, borderRadius: 12, marginBottom: 8 },
  title: { color: colors.text, fontWeight: '700' },
});
