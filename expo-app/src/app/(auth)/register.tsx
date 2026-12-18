import { useAuth } from '@/data/hooks';
import { AppText, Button, Field, Screen, colors, space } from '@/ui';
import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);
  const submit = () => {
    setTouched(true);
    if (!name.trim() || !email.includes('@') || password.length < 6) return;
    register.mutate({ name, email: email.trim(), password });
  };
  return (
    <Screen back title="Create account">
      <View style={{ gap: space.s16 }}>
        <Field
          label="Name"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          error={touched && !name.trim() ? 'Required' : null}
        />
        <Field
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
          error={touched && !email.includes('@') ? 'Enter a valid email' : null}
        />
        <Field
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
          error={touched && password.length < 6 ? 'At least 6 characters' : null}
        />
        {register.isError ? (
          <AppText accessibilityRole="alert" color={colors.burgundyLit}>
            {register.error.message}
          </AppText>
        ) : null}
        <Button
          label={register.isPending ? 'Creating…' : 'Create account'}
          fullWidth
          disabled={register.isPending}
          onPress={submit}
        />
        <Link
          href="/login"
          style={{ color: colors.burgundyLit, paddingVertical: space.s12, textAlign: 'center' }}
        >
          Already have an account? Sign in
        </Link>
      </View>
    </Screen>
  );
}
