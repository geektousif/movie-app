import { View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { colors, space } from './tokens';

export function ErrorState({
  title = 'Couldn’t load this',
  body = 'Check your connection and try again.',
  onRetry,
}: {
  title?: string;
  body?: string;
  onRetry?: () => void;
}) {
  return (
    <View
      accessibilityRole="alert"
      style={{ alignItems: 'center', padding: space.s32, gap: space.s12 }}
    >
      <AppText variant="title" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      <AppText color={colors.muted} style={{ textAlign: 'center' }}>
        {body}
      </AppText>
      {onRetry ? <Button label="Retry" variant="ghost" onPress={onRetry} /> : null}
    </View>
  );
}
