import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
export default function EmptyState({ icon = 'musical-notes-outline', title, message }) {
  return (
    <View style={s.wrap}>
      <Ionicons name={icon} size={48} color={colors.muted} />
      <Text style={s.title}>{title}</Text>
      <Text style={s.msg}>{message}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { alignItems: 'center', padding: 32, gap: 8 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  msg: { color: colors.muted, textAlign: 'center' },
});
