import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, hit, radius, space } from './tokens';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
  fullWidth?: boolean;
};

export function Button({ label, onPress, variant = 'primary', disabled, fullWidth }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' ? styles.primary : styles.ghost,
        fullWidth && { alignSelf: 'stretch' },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <AppText variant="label">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: hit,
    paddingHorizontal: space.s16,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.burgundy },
  ghost: { borderWidth: 1, borderColor: colors.line },
});