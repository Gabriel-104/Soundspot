import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../src/components/Button';
import { CATALOG } from '../../src/data/mockData';
import { useApp } from '../../src/context/AppContext';
import { colors } from '../../src/theme';

// NOTE: recognition is simulated - it waits, then picks a song from a local mock catalog.
export default function Identify() {
  const { addSong, addHistory, songs } = useApp();
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const startListening = () => {
    setResult(null); setSaved(false); setListening(true);
    timer.current = setTimeout(() => {
      const match = CATALOG[Math.floor(Math.random() * CATALOG.length)];
      setResult(match); addHistory(match); setListening(false);
    }, 3000);
  };
  const handleSave = () => { addSong(result); setSaved(true); };
  const alreadyInLibrary = result && songs.some((x) => x.title === result.title && x.artist === result.artist);

  return (
    <View style={s.wrap}>
      <Pressable onPress={startListening} disabled={listening} style={[s.mic, listening && { opacity: 0.6 }]}>
        {listening ? <ActivityIndicator size="large" color="#fff" /> : <Ionicons name="mic" size={64} color="#fff" />}
      </Pressable>
      <Text style={s.hint}>{listening ? 'Listening...' : 'Tap to identify a song'}</Text>
      {result && (
        <View style={s.card}>
          <Text style={s.found}>Match found</Text>
          <Text style={s.title}>{result.title}</Text>
          <Text style={s.sub}>{result.artist} · {result.album} · {result.year}</Text>
          {saved || alreadyInLibrary
            ? <Text style={s.ok}>✓ In your library</Text>
            : <Button title="Save to Library" onPress={handleSave} />}
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  mic: { width: 160, height: 160, borderRadius: 80, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  hint: { color: colors.muted, marginTop: 16, fontSize: 16 },
  card: { width: '100%', backgroundColor: colors.card, borderRadius: 16, padding: 18, marginTop: 32 },
  found: { color: colors.ok, fontWeight: '700' },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 4 },
  sub: { color: colors.muted, marginVertical: 6 },
  ok: { color: colors.ok, fontWeight: '700', marginTop: 8 },
});
