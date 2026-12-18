import { Text, type TextProps } from 'react-native';
import { colors, type, type TypeVariant } from './tokens';

type Props = TextProps & { variant?: TypeVariant; color?: string };

export function AppText({ variant = 'body', color = colors.ivory, style, ...rest }: Props) {
  return (
    <Text
      {...rest}
      style={[type[variant], { color }, variant === 'stat' && { fontVariant: ['tabular-nums'] }, style]}
    />
  );
}