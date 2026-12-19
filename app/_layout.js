import { Stack } from 'expo-router';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '../src/context/AppContext';
import { colors } from '../src/theme';

function RootStack() {
  const { loading, error, setError } = useApp();
  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}><ActivityIndicator size="large" color={colors.accent} /></View>;
  return (
    <View style={styles.root}>
      {error ? (
        <Pressable accessibilityRole="button" onPress={() => setError(null)} style={styles.error}>
          <Text style={styles.errorText}>{error}  ·  Tap to dismiss</Text>
        </Pressable>
      ) : null}
      <Stack screenOptions={{ headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Log In' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="song/[id]" options={{ title: 'Song Details' }} />
        <Stack.Screen name="song/form" options={{ title: 'Song' }} />
      </Stack>
    </View>
  );
}
export default function Layout() {
  return <AppProvider><StatusBar style="light" /><RootStack /></AppProvider>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  error: { padding: 10, backgroundColor: colors.danger },
  errorText: { color: colors.text, textAlign: 'center', fontWeight: '600' },
});
