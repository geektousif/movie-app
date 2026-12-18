import { Pressable, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, hit, radius, space } from './tokens';

type Props = { label: string; selected?: boolean; onPress?: () => void };

export function Chip({ label, selected = false, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4 }}
      style={[styles.base, selected && styles.selected]}
    >
      <AppText variant="caption" color={selected ? colors.bg : colors.ivory}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: hit - 8,
    paddingHorizontal: space.s16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.ivory, borderColor: colors.ivory },
});