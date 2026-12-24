import { useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Button from '../../src/components/Button';
import EmptyState from '../../src/components/EmptyState';
import { useApp } from '../../src/context/AppContext';
import { supabase } from '../../src/lib/supabase';
import { colors } from '../../src/theme';

export default function Profile() {
  const { user, isGuest, setUser, leaveGuestMode, history, songs } = useApp();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    if (isGuest) {
      leaveGuestMode();
    } else {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setLogoutError(error.message);
        return;
      }
      setUser(null);
    }
    router.replace('/login');
  };
  return (
    <View style={s.wrap}>
      <Text style={s.name}>{isGuest ? 'Guest listener' : user?.name}</Text>
      <Text style={s.sub}>{isGuest ? 'Listening without an account' : `${user?.email} · ${songs.length} songs`}</Text>
      {logoutError ? <Text style={s.error}>{logoutError}</Text> : null}
      {!isGuest && (
        <>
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
        </>
      )}
      <Button title={isGuest ? 'Exit Guest Mode' : 'Log Out'} variant="danger" onPress={handleLogout} />
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, padding: 16, backgroundColor: colors.bg },
  name: { color: colors.text, fontSize: 24, fontWeight: '800' },
  sub: { color: colors.muted, marginTop: 2 },
  error: { color: colors.danger, marginTop: 10 },
  h: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  row: { backgroundColor: colors.card, padding: 12, borderRadius: 12, marginBottom: 8 },
  title: { color: colors.text, fontWeight: '700' },
});
