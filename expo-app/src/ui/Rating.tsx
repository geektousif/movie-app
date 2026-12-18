import * as Haptics from 'expo-haptics';
import { View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import { AppText } from './AppText';
import { colors } from './tokens';

const STAR = 40;
const WIDTH = STAR * 5;

type Props = { value: number | null; onChange?: (v: number) => void };

/** Five stars with half steps. Tap the left half of a star for .5, the right half for a whole star. */
export function Rating({ value, onChange }: Props) {
  const current = value ?? 0;
  const enabled = Boolean(onChange);

  const set = (v: number) => {
    if (!onChange) return;
    const next = Math.min(5, Math.max(0.5, v));
    if (next !== value) {
      Haptics.selectionAsync().catch(() => {});
      onChange(next);
    }
  };

  const setFromX = (x: number) => {
    const clampedX = Math.min(WIDTH, Math.max(0, x));
    set(Math.ceil((clampedX / WIDTH) * 10) / 2);
  };

  const pan = usePanGesture({
    enabled,
    runOnJS: true,
    activeOffsetX: [-5, 5],
    failOffsetY: [-15, 15],
    onBegin: (e) => setFromX(e.x),
    onUpdate: (e) => setFromX(e.x),
  });

  const tap = useTapGesture({
    enabled,
    runOnJS: true,
    onDeactivate: (e) => setFromX(e.x),
  });

  const gesture = useCompetingGestures(pan, tap);

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Rating"
        accessibilityValue={{ text: value ? `${value} out of 5` : 'Not rated' }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          set(e.nativeEvent.actionName === 'increment' ? current + 0.5 : current - 0.5)
        }
        style={{ flexDirection: 'row', width: WIDTH, height: 44 }}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.min(1, Math.max(0, current - i)); // 0, .5 or 1
          return (
            <View
              key={i}
              style={{ width: STAR, height: 44, justifyContent: 'center', alignItems: 'center' }}
            >
              <AppText style={{ fontSize: 30, lineHeight: 36 }} color={colors.line}>
                ★
              </AppText>
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  width: STAR * fill,
                  height: 44,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: STAR,
                    height: 44,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <AppText style={{ fontSize: 30, lineHeight: 36 }} color={colors.copper}>
                    ★
                  </AppText>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </GestureDetector>
  );
}
