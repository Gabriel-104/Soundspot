import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors } from '../theme';
export default function FormInput({ label, error, ...props }) {
  return (
    <View style={s.wrap}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.muted} style={[s.input, error && { borderColor: colors.danger }]} {...props} />
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { color: colors.text, marginBottom: 6, fontWeight: '600' },
  input: { backgroundColor: colors.card, color: colors.text, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: colors.border },
  error: { color: colors.danger, marginTop: 4, fontSize: 13 },
});
