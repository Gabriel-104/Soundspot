import { Tabs, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/context/AppContext';
import { colors } from '../../src/theme';

const icon = (name) => ({ color, size }) => <Ionicons name={name} size={size} color={color} />;
export default function TabsLayout() {
  const { user, isGuest } = useApp();
  if (!user && !isGuest) return <Redirect href="/login" />;

  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.text, tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border }, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted }}>
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: icon('library') }} />
      <Tabs.Screen name="identify" options={{ title: 'Identify', tabBarIcon: icon('mic') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
