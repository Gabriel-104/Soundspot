import { useState } from 'react';
import { ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import FormInput from '../../src/components/FormInput';
import Button from '../../src/components/Button';
import { songSchema, getErrors } from '../../src/schemas';
import { useApp } from '../../src/context/AppContext';

export default function SongForm() {
  const { id } = useLocalSearchParams(); // present = edit mode
  const { songs, addSong, updateSong } = useApp();
  const router = useRouter();
  const existing = songs.find((x) => x.id === id);
  const [form, setForm] = useState({
    title: existing?.title ?? '', artist: existing?.artist ?? '', album: existing?.album ?? '',
    genre: existing?.genre ?? '', year: existing?.year ?? '',
  });
  const [errors, setErrors] = useState({});
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = () => {
    const result = songSchema.safeParse(form);
    if (!result.success) return setErrors(getErrors(result));
    if (existing) updateSong(existing.id, result.data); else addSong(result.data);
    Alert.alert('Saved', existing ? 'Song updated.' : 'Song added to your library.');
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: existing ? 'Edit Song' : 'Add Song' }} />
      <FormInput label="Title" value={form.title} onChangeText={set('title')} error={errors.title} />
      <FormInput label="Artist" value={form.artist} onChangeText={set('artist')} error={errors.artist} />
      <FormInput label="Album (optional)" value={form.album} onChangeText={set('album')} />
      <FormInput label="Genre" value={form.genre} onChangeText={set('genre')} error={errors.genre} placeholder="Pop, Rock, Jazz..." />
      <FormInput label="Year" value={form.year} onChangeText={set('year')} error={errors.year} keyboardType="number-pad" maxLength={4} />
      <Button title={existing ? 'Save Changes' : 'Add Song'} onPress={handleSubmit} />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}
