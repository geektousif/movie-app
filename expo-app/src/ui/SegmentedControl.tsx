import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, hit, radius } from './tokens';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
};

/** Controlled: the parent owns the selected value. */
export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.item, selected && styles.selected]}
          >
            <AppText variant="label" color={selected ? colors.ivory : colors.muted}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 3,
  },
  item: {
    flex: 1,
    minHeight: hit - 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.card - 1,
  },
  selected: {
    backgroundColor: colors.raised,
    borderBottomWidth: 2,
    borderBottomColor: colors.copper,
  },
});
