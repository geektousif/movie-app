import { View } from 'react-native';
import { AppText } from './AppText';
import { colors } from './tokens';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || '?';

export function Avatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <View
      accessible
      accessibilityLabel={name}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppText
        color={colors.ivory}
        style={{ fontSize: size * 0.38, lineHeight: size * 0.5, fontWeight: '600' }}
      >
        {initials(name)}
      </AppText>
    </View>
  );
}
