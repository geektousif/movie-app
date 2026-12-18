import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radius, space } from './tokens';

/** A recommendation message set like a handwritten note on a ticket stub. */
export function NoteCard({ message, from }: { message: string; from: string }) {
  return (
    <View style={styles.card} accessible accessibilityLabel={`Note from ${from}: ${message}`}>
      <View style={[styles.notch, { left: -8 }]} />
      <View style={[styles.notch, { right: -8 }]} />
      <AppText variant="note" color={colors.paperInk}>
        {message}
      </AppText>
      <AppText variant="caption" color={colors.paperInk} style={{ marginTop: space.s8, opacity: 0.7 }}>
        — {from}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paper,
    borderRadius: radius.card,
    paddingVertical: space.s16,
    paddingHorizontal: space.s24,
    overflow: 'hidden',
  },
  // cut-outs use the page background, so place this card on `colors.bg`
  notch: {
    position: 'absolute',
    top: '50%',
    marginTop: -8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.bg,
  },
});