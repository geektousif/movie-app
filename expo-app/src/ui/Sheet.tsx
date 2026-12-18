import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppText } from './AppText';
import { colors, hit, radius, space } from './tokens';

type Props = { visible: boolean; onClose: () => void; title?: string; children: ReactNode };

/**
 * Bottom sheet built on Modal (works on native and web). To get drag-to-dismiss later,
 * reimplement this one file on top of @gorhom/bottom-sheet; no screen needs to change.
 */
export function Sheet({ visible, onClose, title, children }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={styles.scrim}
          onPress={onClose}
        />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.sheet}>
            <View style={styles.grab} />
            {title ? (
              <AppText variant="title" style={{ marginBottom: space.s16 }}>
                {title}
              </AppText>
            ) : null}
            <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 520 }}>
              {children}
            </ScrollView>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
              <AppText variant="label" color={colors.muted}>
                Close
              </AppText>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

/** A tappable option row for sheets. */
export function SheetOption({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[styles.option, selected && { borderColor: colors.copper }]}
    >
      <View style={{ flex: 1 }}>
        <AppText variant="label">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color={colors.muted}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.62)' },
  sheet: {
    backgroundColor: colors.raised,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    padding: space.s24,
    paddingTop: space.s12,
  },
  grab: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: space.s16,
  },
  close: { minHeight: hit, alignItems: 'center', justifyContent: 'center', marginTop: space.s8 },
  option: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.s16,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
    marginBottom: space.s8,
  },
});
