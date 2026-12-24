import { useState } from 'react';
import { ScrollView, Alert, Text } from 'react-native';
import { useLocalSearchParams, useRouter, Stack, Redirect } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import FormInput from '../../src/components/FormInput';
import Button from '../../src/components/Button';
import { songSchema, getErrors } from '../../src/schemas';
import { useApp } from '../../src/context/AppContext';
import { updateSongDetails, uploadUserSong } from '../../src/lib/songStorage';
import { colors } from '../../src/theme';

export default function SongForm() {
  const { id } = useLocalSearchParams(); // present = edit mode
  const { songs, updateSong, user, refreshCloudSongs } = useApp();
  const router = useRouter();
  const existing = songs.find((x) => x.id === id);
  const [form, setForm] = useState({
    title: existing?.title ?? '', artist: existing?.artist ?? '', album: existing?.album ?? '',
    genre: existing?.genre ?? '', year: existing?.year ?? '',
  });
  const [errors, setErrors] = useState({});
  const [selectedAudio, setSelectedAudio] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  if (!user) return <Redirect href="/(tabs)/library" />;

  const chooseAudio = async () => {
    try {
      const selection = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        multiple: false,
        copyToCacheDirectory: true,
        base64: false,
      });
      if (!selection.canceled) {
        setSelectedAudio(selection.assets[0]);
        setErrors((current) => ({ ...current, file: undefined }));
        setUploadError('');
      }
    } catch (error) {
      setUploadError(error.message || 'Could not open the audio file picker.');
    }
  };

  const handleSubmit = async () => {
    const result = songSchema.safeParse(form);
    if (!result.success) return setErrors(getErrors(result));
    if (existing?.isCloudTrack) {
      setSaving(true);
      setUploadError('');
      try {
        await updateSongDetails(user.id, existing.path, result.data);
        let refreshWarning = '';
        try {
          await refreshCloudSongs();
        } catch (error) {
          refreshWarning = `Details were saved, but the library could not refresh: ${error.message}`;
        }
        Alert.alert('Saved', refreshWarning || 'Song details updated.');
        router.back();
      } catch (error) {
        setUploadError(error.message || 'Could not save song details.');
      } finally {
        setSaving(false);
      }
      return;
    }
    if (existing) {
      updateSong(existing.id, result.data);
      Alert.alert('Saved', 'Song updated.');
      router.back();
      return;
    }
    if (!selectedAudio) {
      setErrors({ file: 'Choose an audio file to upload.' });
      return;
    }

    setSaving(true);
    setUploadError('');
    try {
      await uploadUserSong(user.id, selectedAudio, result.data);
      let refreshWarning = '';
      try {
        await refreshCloudSongs();
      } catch (error) {
        refreshWarning = `The upload succeeded, but the library could not refresh: ${error.message}`;
      }
      Alert.alert('Uploaded', refreshWarning || 'Song added to the shared library.');
      router.back();
    } catch (error) {
      setUploadError(error.message || 'Could not upload this song.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: existing?.isCloudTrack ? 'Edit Song Details' : (existing ? 'Edit Song' : 'Add Song') }} />
      <FormInput label="Title" value={form.title} onChangeText={set('title')} error={errors.title} />
      <FormInput label="Artist" value={form.artist} onChangeText={set('artist')} error={errors.artist} />
      <FormInput label="Album (optional)" value={form.album} onChangeText={set('album')} />
      <FormInput label="Genre" value={form.genre} onChangeText={set('genre')} error={errors.genre} placeholder="Pop, Rock, Jazz..." />
      <FormInput label="Year" value={form.year} onChangeText={set('year')} error={errors.year} keyboardType="number-pad" maxLength={4} />
      {!existing && (
        <>
          <Button title={selectedAudio ? 'Choose a different audio file' : 'Choose audio file'} variant="ghost" onPress={chooseAudio} disabled={saving} />
          {selectedAudio ? <Text>{selectedAudio.name}</Text> : null}
          {errors.file ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{errors.file}</Text> : null}
        </>
      )}
      {uploadError ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{uploadError}</Text> : null}
      <Button
        title={existing?.isCloudTrack ? (saving ? 'Saving...' : 'Save Details') : (existing ? 'Save Changes' : (saving ? 'Uploading...' : 'Upload Song'))}
        onPress={handleSubmit}
        disabled={saving}
      />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} disabled={saving} />
    </ScrollView>
  );
}
