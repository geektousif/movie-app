import { View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { Sheet } from './Sheet';
import { colors, space } from './tokens';

type Props = {
  visible: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
};

/** In-app confirmation (Alert.alert does nothing on web). */
export function ConfirmSheet({ visible, title, body, confirmLabel, onConfirm, onClose }: Props) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {body ? (
        <AppText color={colors.muted} style={{ marginBottom: space.s16 }}>
          {body}
        </AppText>
      ) : null}
      <View style={{ gap: space.s8 }}>
        <Button
          label={confirmLabel}
          fullWidth
          onPress={() => {
            onClose();
            onConfirm();
          }}
        />
        <Button label="Cancel" variant="ghost" fullWidth onPress={onClose} />
      </View>
    </Sheet>
  );
}
