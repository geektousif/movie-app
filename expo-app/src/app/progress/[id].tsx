import { useEvents, useMarkWatched, useMedia, useUnmarkWatched } from '@/data/hooks';
import { seriesProgress } from '@/domain/progress';
import type { EpisodeRef, Media } from '@/domain/types';
import {
  AppText,
  Button,
  Chip,
  ProgressBar,
  QueryBoundary,
  Screen,
  colors,
  hit,
  space,
  useToast,
} from '@/ui';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

function Episodes({ media }: { media: Media }) {
  const events = useEvents();
  const mark = useMarkWatched();
  const unmark = useUnmarkWatched();
  const toast = useToast();
  const seasons = media.seasons ?? [];
  const progress = useMemo(() => seriesProgress(media, events.data ?? []), [media, events.data]);
  const [season, setSeason] = useState<number | null>(null);
  const current = season ?? progress.next?.season ?? seasons[0]?.season ?? 1;
  const info = seasons.find((s) => s.season === current);
  const seen = new Set(
    (events.data ?? [])
      .filter((e) => e.mediaId === media.id)
      .map((e) => `${e.season}:${e.episode}`),
  );
  const ref = (s: number, e: number): EpisodeRef => ({ mediaId: media.id, season: s, episode: e });

  const upTo = (s: number, e: number) => {
    const refs: EpisodeRef[] = [];
    for (const se of seasons) {
      if (se.season > s) break;
      for (let ep = 1; ep <= se.episodes; ep++) {
        if (se.season === s && ep > e) break;
        if (!seen.has(`${se.season}:${ep}`)) refs.push(ref(se.season, ep));
      }
    }
    if (!refs.length) return;
    mark.mutate(refs);
    toast.show({
      message: `Marked ${refs.length} episode${refs.length > 1 ? 's' : ''} watched`,
      actionLabel: 'Undo',
      onAction: () => refs.forEach((r) => unmark.mutate(r)),
    });
  };

  return (
    <View style={{ gap: space.s16 }}>
      <View style={{ gap: space.s8 }}>
        <AppText variant="caption" color={colors.muted}>
          {progress.watched} of {progress.total} watched
          {progress.next
            ? ` · next S${progress.next.season} E${progress.next.episode}`
            : ' · all done'}
        </AppText>
        <ProgressBar value={progress.fraction} label="Series progress" />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: space.s8 }}
      >
        {seasons.map((s) => (
          <Chip
            key={s.season}
            label={`Season ${s.season}`}
            selected={s.season === current}
            onPress={() => setSeason(s.season)}
          />
        ))}
      </ScrollView>
      {info ? (
        <View>
          <AppText variant="caption" color={colors.muted} style={{ marginBottom: space.s8 }}>
            Tap to toggle. Press and hold to mark everything up to that episode.
          </AppText>
          {Array.from({ length: info.episodes }, (_, i) => i + 1).map((ep) => {
            const watched = seen.has(`${current}:${ep}`);
            return (
              <Pressable
                key={ep}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: watched }}
                accessibilityLabel={`Season ${current}, episode ${ep}`}
                accessibilityHint="Press and hold to mark everything up to this episode"
                onPress={() =>
                  watched ? unmark.mutate(ref(current, ep)) : mark.mutate([ref(current, ep)])
                }
                onLongPress={() => upTo(current, ep)}
                style={{
                  minHeight: 56,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: space.s12,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.line,
                }}
              >
                <AppText variant="title" style={{ width: 44 }}>
                  E{ep}
                </AppText>
                <View style={{ flex: 1 }}>
                  <AppText color={watched ? colors.muted : colors.ivory}>Episode {ep}</AppText>
                  <AppText variant="caption" color={colors.muted}>
                    {media.runtimeMin} min
                  </AppText>
                </View>
                <View
                  style={{
                    width: hit,
                    height: hit,
                    borderRadius: hit / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 1,
                    borderColor: watched ? colors.copper : colors.border,
                    backgroundColor: watched ? colors.copper : 'transparent',
                  }}
                >
                  <AppText color={watched ? colors.bg : colors.muted} style={{ fontWeight: '700' }}>
                    {watched ? '✓' : ''}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
          <View style={{ marginTop: space.s16 }}>
            <Button
              label={`Mark all of season ${current} watched`}
              variant="ghost"
              fullWidth
              onPress={() => upTo(current, info.episodes)}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function Progress() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const media = useMedia(id);
  return (
    <Screen back kicker="Episodes" title={media.data?.title ?? ''}>
      <QueryBoundary query={media}>{(m) => <Episodes media={m} />}</QueryBoundary>
    </Screen>
  );
}
