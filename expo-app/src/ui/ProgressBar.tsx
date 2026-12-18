import { View } from 'react-native';
import { colors } from './tokens';

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={{ height: 3, borderRadius: 2, backgroundColor: colors.line, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct}%`, height: 3, backgroundColor: colors.copper }} />
    </View>
  );
}