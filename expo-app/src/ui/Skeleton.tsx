import { useEffect } from 'react';
import { View, type DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius, space } from './tokens';

/** A pulsing placeholder block. Holds still when the user prefers reduced motion. */
export function Skeleton({
  width = '100%',
  height = 16,
  round = radius.poster,
}: {
  width?: DimensionValue;
  height?: number;
  round?: number;
}) {
  const reduce = useReducedMotion();
  const o = useSharedValue(0.55);
  useEffect(() => {
    if (reduce) return;
    o.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true);
  }, [reduce, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View
      style={[{ width, height, borderRadius: round, backgroundColor: colors.raised }, style]}
    />
  );
}

export function PosterGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s12 }}
      accessibilityLabel="Loading"
    >
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} width="30%" height={150} />
      ))}
    </View>
  );
}

export function RowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View style={{ gap: space.s16 }} accessibilityLabel="Loading">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: space.s12 }}>
          <Skeleton width={56} height={84} />
          <View style={{ flex: 1, gap: space.s8, paddingTop: space.s8 }}>
            <Skeleton width="70%" height={18} />
            <Skeleton width="40%" height={13} />
          </View>
        </View>
      ))}
    </View>
  );
}
