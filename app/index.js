import { View, Text, StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '../src/components/Button';
import { useApp } from '../src/context/AppContext';
import { colors } from '../src/theme';

export default function Welcome() {
  const { user } = useApp();
  const router = useRouter();
  if (user) return <Redirect href="/(tabs)/library" />; // already logged in
  return (
    <View style={s.wrap}>
      <Ionicons name="headset" size={88} color={colors.accent} />
      <Text style={s.title}>SoundSpot</Text>
      <Text style={s.tag}>Your music library, plus instant song identification.</Text>
      <View style={{ width: '100%', marginTop: 32 }}><Button title="Get Started" onPress={() => router.push('/login')} /></View>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: colors.text, fontSize: 36, fontWeight: '800', marginTop: 12 },
  tag: { color: colors.muted, textAlign: 'center', marginTop: 8, fontSize: 16 },
});
