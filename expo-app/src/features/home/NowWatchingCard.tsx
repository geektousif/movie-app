import { seriesProgress } from '@/domain/progress';
import type { LibraryItem, WatchEvent } from '@/domain/types';
import { AppText, Button, PosterCard, ProgressBar, colors, space } from '@/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { RatingSheet } from '../tracking/RatingSheet';
import { useMarkNext } from '../tracking/useMarkNext';

export function NowWatchingCard({ item, events }: { item: LibraryItem; events: WatchEvent[] }) {
  const router = useRouter();
  const markNext = useMarkNext();
  const [rate, setRate] = useState(false);
  const p = seriesProgress(item.media, events);
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: space.s12,
        backgroundColor: colors.surface,
        borderRadius: 4,
        padding: space.s12,
      }}
    >
      <PosterCard
        title={item.media.title}
        color={item.media.posterColor}
        width={84}
        onPress={() => router.push({ pathname: '/media/[id]', params: { id: item.mediaId } })}
      />
      <View style={{ flex: 1, gap: space.s4 }}>
        <AppText variant="caption" color={colors.muted}>
          Now watching
        </AppText>
        <AppText variant="title">{item.media.title}</AppText>
        <AppText variant="caption" color={colors.muted}>
          {p.next
            ? `Next: S${p.next.season} E${p.next.episode} · ${item.media.runtimeMin} min`
            : 'All episodes watched'}
        </AppText>
        <View style={{ marginVertical: space.s8 }}>
          <ProgressBar value={p.fraction} label={`${p.watched} of ${p.total} episodes`} />
        </View>
        {p.next ? (
          <Button
            label={`Mark S${p.next.season} E${p.next.episode} watched`}
            fullWidth
            onPress={() => markNext(item.media, p, () => setRate(true))}
          />
        ) : null}
      </View>
      <RatingSheet
        mediaId={item.mediaId}
        title={item.media.title}
        visible={rate}
        onClose={() => setRate(false)}
      />
    </View>
  );
}
