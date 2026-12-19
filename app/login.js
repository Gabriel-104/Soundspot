import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import FormInput from '../src/components/FormInput';
import Button from '../src/components/Button';
import { loginSchema, getErrors } from '../src/schemas';
import { DEMO_USER } from '../src/data/mockData';
import { useApp } from '../src/context/AppContext';
import { colors } from '../src/theme';

export default function Login() {
  const { setUser } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');

  const handleLogin = () => {
    setLoginError('');
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) return setErrors(getErrors(result));
    setErrors({});
    // Mock authentication: compare with predefined credentials
    if (result.data.email.toLowerCase() === DEMO_USER.email && result.data.password === DEMO_USER.password) {
      setUser({ name: DEMO_USER.name, email: DEMO_USER.email });
      router.replace('/(tabs)/library');
    } else setLoginError('Incorrect email or password.');
  };

  return (
    <View style={s.wrap}>
      <Text style={s.h}>Welcome back</Text>
      <FormInput label="Email" value={email} onChangeText={setEmail} error={errors.email} autoCapitalize="none" keyboardType="email-address" placeholder="demo@soundspot.app" />
      <FormInput label="Password" value={password} onChangeText={setPassword} error={errors.password} secureTextEntry placeholder="Password" />
      {loginError ? <Text style={s.err}>{loginError}</Text> : null}
      <Button title="Log In" onPress={handleLogin} />
      <Text style={s.hint}>Demo: demo@soundspot.app / Music123</Text>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, padding: 24 },
  h: { color: colors.text, fontSize: 26, fontWeight: '800', marginBottom: 20 },
  err: { color: colors.danger, marginBottom: 8, textAlign: 'center' },
  hint: { color: colors.muted, textAlign: 'center', marginTop: 16 },
});
