import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';
export default function Button({ title, onPress, variant = 'primary', disabled }) {
  const bg = variant === 'danger' ? colors.danger : variant === 'ghost' ? 'transparent' : colors.accent;
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }, variant === 'ghost' && s.ghost]}>
      <Text style={s.text}>{title}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  btn: { padding: 14, borderRadius: 12, alignItems: 'center', marginVertical: 4 },
  ghost: { borderWidth: 1, borderColor: colors.border },
  text: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
