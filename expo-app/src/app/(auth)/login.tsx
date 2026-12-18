import { env } from '@/config/env';
import { useAuth } from '@/data/hooks';
import { AppText, Button, Field, Screen, colors, space } from '@/ui';
import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);
  const emailError = touched && !email.includes('@') ? 'Enter a valid email' : null;
  const pwError = touched && password.length < 6 ? 'At least 6 characters' : null;
  const submit = () => {
    setTouched(true);
    if (!email.includes('@') || password.length < 6) return;
    login.mutate({ email: email.trim(), password });
  };
  return (
    <Screen>
      <View style={{ gap: space.s16, paddingTop: space.s48 }}>
        <AppText variant="display">ReelShelf</AppText>
        <AppText color={colors.muted}>A quiet shelf for what you watch.</AppText>
        <Field
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
          error={emailError}
        />
        <Field
          label="Password"
          secureTextEntry
          autoComplete="password"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
          error={pwError}
        />
        {login.isError ? (
          <AppText accessibilityRole="alert" color={colors.burgundyLit}>
            {login.error.message}
          </AppText>
        ) : null}
        <Button
          label={login.isPending ? 'Signing in…' : 'Sign in'}
          fullWidth
          disabled={login.isPending}
          onPress={submit}
        />
        <Link
          href="/register"
          style={{ color: colors.burgundyLit, paddingVertical: space.s12, textAlign: 'center' }}
        >
          New here? Create an account
        </Link>
        {env.useMock ? (
          <AppText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
            Demo mode: any email and a password of 6+ characters works.
          </AppText>
        ) : null}
      </View>
    </Screen>
  );
}
