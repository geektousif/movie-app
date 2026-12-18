import { MONTH_INITIALS } from '@/domain/dates';
import { AppText, colors, space } from '@/ui';
import { View } from 'react-native';
import Svg, { G, Rect, Text as SvgText } from 'react-native-svg';

const W = 320;
const H = 110;

export function MonthBars({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  const peak = values.indexOf(Math.max(...values));
  const slot = W / 12;
  const monthName = new Date(2000, peak, 1).toLocaleString('en-GB', { month: 'long' });
  return (
    <View
      accessible
      accessibilityLabel={`Monthly activity. Busiest month: ${monthName}, ${values[peak]} watches.`}
      style={{ gap: space.s8 }}
    >
      <Svg width="100%" height={H + 18} viewBox={`0 0 ${W} ${H + 18}`}>
        {values.map((v, i) => {
          const h = Math.max(2, (v / max) * H);
          return (
            <G key={i}>
              <Rect
                x={i * slot + 4}
                y={H - h}
                width={slot - 8}
                height={h}
                fill={i === peak && v > 0 ? colors.burgundyLit : colors.copper}
                opacity={v === 0 ? 0.25 : 1}
              />
              <SvgText
                x={i * slot + slot / 2}
                y={H + 14}
                fontSize={11}
                fill={colors.muted}
                textAnchor="middle"
              >
                {MONTH_INITIALS[i]}
              </SvgText>
            </G>
          );
        })}
      </Svg>
      <AppText variant="caption" color={colors.muted}>
        Busiest month: {monthName}
      </AppText>
    </View>
  );
}
