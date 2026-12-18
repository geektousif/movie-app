import type { RecItem } from '@/domain/types';
import { AppText, Button, MediaRow, NoteCard, colors, space } from '@/ui';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import type { RespondKind } from './RespondSheet';

const STATUS: Record<RecItem['status'], string> = {
  sent: 'New',
  seen: 'Already seen',
  added: 'On the watchlist',
  declined: 'Not for me',
};

export function RecCard({
  rec,
  direction,
  onRespond,
}: {
  rec: RecItem;
  direction: 'received' | 'sent';
  onRespond?: (rec: RecItem, kind: RespondKind) => void;
}) {
  const router = useRouter();
  const other = direction === 'received' ? rec.from : rec.to;
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 4,
        padding: space.s12,
        gap: space.s12,
      }}
    >
      <MediaRow
        media={rec.media}
        subtitle={`${direction === 'received' ? 'from' : 'to'} ${other.name} · ${STATUS[rec.status]}`}
        onPress={() => router.push({ pathname: '/media/[id]', params: { id: rec.mediaId } })}
      />
      <NoteCard message={rec.message} from={rec.from.name} />
      {rec.reply ? (
        <AppText variant="note" color={colors.muted}>
          Reply: “{rec.reply}”
        </AppText>
      ) : null}
      {direction === 'received' && rec.status === 'sent' && onRespond ? (
        <View style={{ flexDirection: 'row', gap: space.s8 }}>
          <View style={{ flex: 2 }}>
            <Button label="Add to watchlist" fullWidth onPress={() => onRespond(rec, 'added')} />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              label="Seen it"
              variant="ghost"
              fullWidth
              onPress={() => onRespond(rec, 'seen')}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              label="Pass"
              variant="ghost"
              fullWidth
              onPress={() => onRespond(rec, 'declined')}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}
