import { useUpsertEntry } from '@/data/hooks';
import { AppText, Button, Field, Rating, Sheet, colors, space, useToast } from '@/ui';
import { useState } from 'react';
import { View } from 'react-native';

const label = (r: number | null) =>
  r === null
    ? 'Tap a star. Left half is half a point.'
    : r >= 4.5
      ? 'Loved it'
      : r >= 3.5
        ? 'Really good'
        : r >= 2.5
          ? 'It was fine'
          : 'Not for me';

type Props = {
  mediaId: string;
  title: string;
  visible: boolean;
  onClose: () => void;
  initial?: number | null;
};

/** The form mounts only while the sheet is open, so it starts fresh every time. */
function RatingForm({ mediaId, title, onClose, initial }: Omit<Props, 'visible'>) {
  const [rating, setRating] = useState<number | null>(initial ?? null);
  const [note, setNote] = useState('');
  const upsert = useUpsertEntry();
  const toast = useToast();
  const save = () => {
    onClose();
    upsert.mutate(
      { mediaId, rating, ...(note.trim() ? { note: note.trim() } : {}) },
      { onSuccess: () => toast.show({ message: 'Rating saved' }) },
    );
  };
  return (
    <>
      <AppText variant="title" style={{ textAlign: 'center' }}>
        How was {title}?
      </AppText>
      <View style={{ alignItems: 'center', marginVertical: space.s16 }}>
        <Rating value={rating} onChange={setRating} />
        <AppText
          variant="note"
          color={colors.muted}
          style={{ marginTop: space.s8, textAlign: 'center' }}
        >
          {label(rating)}
        </AppText>
      </View>
      <Field
        placeholder="One line for your journal (optional)"
        value={note}
        onChangeText={setNote}
        maxLength={140}
      />
      <View style={{ flexDirection: 'row', gap: space.s12, marginTop: space.s16 }}>
        <View style={{ flex: 2 }}>
          <Button
            label="Save"
            fullWidth
            disabled={rating === null && !note.trim()}
            onPress={save}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Skip" variant="ghost" fullWidth onPress={onClose} />
        </View>
      </View>
    </>
  );
}

export function RatingSheet({ visible, ...rest }: Props) {
  return (
    <Sheet visible={visible} onClose={rest.onClose}>
      {visible ? <RatingForm {...rest} /> : null}
    </Sheet>
  );
}
