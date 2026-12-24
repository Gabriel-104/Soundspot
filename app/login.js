import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import FormInput from '../src/components/FormInput';
import Button from '../src/components/Button';
import { loginSchema, getErrors } from '../src/schemas';
import { supabase } from '../src/lib/supabase';
import { useApp } from '../src/context/AppContext';
import { colors } from '../src/theme';

export default function Login() {
  const { continueAsGuest } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoginError('');
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) return setErrors(getErrors(result));
    setErrors({});
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(result.data);
    setLoading(false);
    if (error) return setLoginError(error.message);
    router.replace('/(tabs)/library');
  };

  const handleSignUp = async () => {
    setLoginError('');
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) return setErrors(getErrors(result));
    setErrors({});
    setLoading(true);
    const { data, error } = await supabase.auth.signUp(result.data);
    setLoading(false);
    if (error) return setLoginError(error.message);
    if (!data.session) return setLoginError('Check your email to confirm your account.');
    router.replace('/(tabs)/library');
  };

  return (
    <View style={s.wrap}>
      <Text style={s.h}>Welcome back</Text>
      <FormInput label="Email" value={email} onChangeText={setEmail} error={errors.email} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
      <FormInput label="Password" value={password} onChangeText={setPassword} error={errors.password} secureTextEntry placeholder="Password" />
      {loginError ? <Text style={s.err}>{loginError}</Text> : null}
      <Button title={loading ? 'Please wait...' : 'Log In'} onPress={handleLogin} disabled={loading} />
      <Button title="Create Account" variant="ghost" onPress={handleSignUp} disabled={loading} />
      <Button title="Continue as Anonymous" variant="ghost" onPress={() => {
        continueAsGuest();
        router.replace('/(tabs)/library');
      }} disabled={loading} />
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, padding: 24 },
  h: { color: colors.text, fontSize: 26, fontWeight: '800', marginBottom: 20 },
  err: { color: colors.danger, marginBottom: 8, textAlign: 'center' },
  hint: { color: colors.muted, textAlign: 'center', marginTop: 16 },
});
