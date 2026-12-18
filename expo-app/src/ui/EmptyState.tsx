import { View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { colors, space } from './tokens';

type Props = { title: string; body: string; actionLabel?: string; onAction?: () => void };

export function EmptyState({ title, body, actionLabel, onAction }: Props) {
  return (
    <View style={{ alignItems: 'center', padding: space.s32, gap: space.s12 }}>
      <AppText variant="title" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      <AppText variant="body" color={colors.muted} style={{ textAlign: 'center' }}>
        {body}
      </AppText>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} variant="ghost" /> : null}
    </View>
  );
}