import {
  useLibrary,
  useMedia,
  useRemoveEntry,
  useSeriesProgress,
  useUpsertEntry,
} from '@/data/hooks';
import type { WatchStatus } from '@/domain/types';
import { AddToListSheet } from '@/features/lists/ListSheets';
import { RecommendSheet } from '@/features/recs/RecommendSheet';
import { RatingSheet } from '@/features/tracking/RatingSheet';
import { useMarkNext } from '@/features/tracking/useMarkNext';
import {
  AppText,
  Button,
  Chip,
  ConfirmSheet,
  Field,
  ProgressBar,
  QueryBoundary,
  Rating,
  Screen,
  Skeleton,
  colors,
  space,
  useToast,
} from '@/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

const STATUSES: { value: WatchStatus; label: string; toast: string }[] = [
  { value: 'want', label: 'Want', toast: 'Added to Want to watch' },
  { value: 'watching', label: 'Watching', toast: 'Added to Watching' },
  { value: 'finished', label: 'Watched', toast: 'Added to Watched' },
];

function NoteField({
  saved,
  enabled,
  onSave,
}: {
  saved: string;
  enabled: boolean;
  onSave: (note: string) => void;
}) {
  const [note, setNote] = useState(saved);
  return (
    <Field
      label="My note"
      placeholder={
        enabled ? 'What stayed with you?' : 'Add this title to your library to write a note'
      }
      editable={enabled}
      value={note}
      onChangeText={setNote}
      onBlur={() => {
        if (enabled && note !== saved) onSave(note);
      }}
      multiline
      style={{
        minHeight: 72,
        textAlignVertical: 'top',
        fontFamily: 'Newsreader_400Regular_Italic',
        fontSize: 17,
      }}
    />
  );
}

export default function MediaDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const mediaQ = useMedia(id);
  const library = useLibrary();
  const upsert = useUpsertEntry();
  const remove = useRemoveEntry();
  const markNext = useMarkNext();
  const media = mediaQ.data;
  const entry = library.data?.find((e) => e.mediaId === id);
  const progress = useSeriesProgress(media);
  const [sheet, setSheet] = useState<'rate' | 'recommend' | 'list' | 'remove' | null>(null);

  const setStatus = (status: WatchStatus, label: string) => {
    const had = !!entry;
    upsert.mutate(
      { mediaId: id, status },
      {
        onSuccess: () => {
          toast.show(
            had
              ? { message: 'Status updated' }
              : { message: label, actionLabel: 'Undo', onAction: () => remove.mutate(id) },
          );
          if (status === 'finished' && media?.type === 'movie') setSheet('rate');
        },
      },
    );
  };

  return (
    <Screen back>
      <QueryBoundary query={mediaQ} skeleton={<Skeleton height={260} />}>
        {(m) => (
          <View style={{ gap: space.s20 }}>
            <View
              style={{
                height: 240,
                backgroundColor: m.posterColor,
                borderRadius: 3,
                padding: space.s20,
                justifyContent: 'flex-end',
              }}
              accessible
              accessibilityLabel={`Poster for ${m.title}`}
            >
              <AppText
                variant="display"
                style={{ fontSize: 40, lineHeight: 42 }}
                accessibilityRole="header"
              >
                {m.title}
              </AppText>
            </View>
            <View>
              <AppText color={colors.muted}>
                {m.type === 'movie' ? 'Film' : 'Series'} · {m.year} · {m.genres.join(', ')} ·{' '}
                {m.type === 'movie'
                  ? `${m.runtimeMin} min`
                  : `${m.seasons?.length ?? 0} season${(m.seasons?.length ?? 0) === 1 ? '' : 's'}`}
              </AppText>
              <AppText variant="caption" color={colors.muted}>
                Directed by {m.director}
              </AppText>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s8 }}>
              {STATUSES.map((s) => (
                <Chip
                  key={s.value}
                  label={s.label}
                  selected={entry?.status === s.value}
                  onPress={() => setStatus(s.value, s.toast)}
                />
              ))}
              {entry ? (
                <Chip
                  label="Dropped"
                  selected={entry.status === 'dropped'}
                  onPress={() => setStatus('dropped', '')}
                />
              ) : null}
            </View>

            <View>
              <AppText variant="caption" color={colors.muted}>
                Your rating
              </AppText>
              <Rating
                value={entry?.rating ?? null}
                onChange={(r) => upsert.mutate({ mediaId: id, rating: r })}
              />
            </View>

            <AppText variant="note" style={{ fontSize: 18, lineHeight: 25 }}>
              {m.overview}
            </AppText>

            {m.type === 'series' && progress ? (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 4,
                  padding: space.s16,
                  gap: space.s12,
                }}
              >
                <AppText variant="caption" color={colors.muted}>
                  Progress · {progress.watched} of {progress.total} episodes
                </AppText>
                <ProgressBar value={progress.fraction} label="Series progress" />
                <View style={{ flexDirection: 'row', gap: space.s8 }}>
                  {progress.next ? (
                    <View style={{ flex: 1 }}>
                      <Button
                        label={`Mark S${progress.next.season} E${progress.next.episode} watched`}
                        fullWidth
                        onPress={() => markNext(m, progress, () => setSheet('rate'))}
                      />
                    </View>
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Button
                      label="Episodes"
                      variant="ghost"
                      fullWidth
                      onPress={() => router.push({ pathname: '/progress/[id]', params: { id } })}
                    />
                  </View>
                </View>
              </View>
            ) : null}

            <NoteField
              key={entry?.note ?? ''}
              saved={entry?.note ?? ''}
              enabled={!!entry}
              onSave={(note) => upsert.mutate({ mediaId: id, note })}
            />

            <View style={{ gap: space.s8 }}>
              <Button
                label="Recommend to a friend"
                fullWidth
                onPress={() => setSheet('recommend')}
              />
              <Button
                label="Add to a list"
                variant="ghost"
                fullWidth
                onPress={() => setSheet('list')}
              />
              {entry ? (
                <Button
                  label="Remove from library"
                  variant="ghost"
                  fullWidth
                  onPress={() => setSheet('remove')}
                />
              ) : null}
            </View>

            <RatingSheet
              mediaId={id}
              title={m.title}
              initial={entry?.rating ?? null}
              visible={sheet === 'rate'}
              onClose={() => setSheet(null)}
            />
            <RecommendSheet
              media={m}
              visible={sheet === 'recommend'}
              onClose={() => setSheet(null)}
            />
            <AddToListSheet
              mediaId={id}
              visible={sheet === 'list'}
              onClose={() => setSheet(null)}
            />
            <ConfirmSheet
              visible={sheet === 'remove'}
              title="Remove from library?"
              body="This also removes your watch history for this title."
              confirmLabel="Remove"
              onClose={() => setSheet(null)}
              onConfirm={() => remove.mutate(id, { onSuccess: () => router.back() })}
            />
          </View>
        )}
      </QueryBoundary>
    </Screen>
  );
}
