import { events, friends, library, media, recommendations } from '@/data/mock';
import { seriesProgress } from '@/domain/progress';
import {
  AppText,
  Avatar,
  Button,
  Chip,
  colors,
  EmptyState,
  ErrorState,
  NoteCard,
  PosterCard,
  ProgressBar,
  Rating,
  SegmentedControl,
  Sheet,
  SheetOption,
  Skeleton,
  space,
  useToast,
} from '@/ui';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const STATUSES = ['Want', 'Watching', 'Watched'] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.s12 }}>
      <AppText variant="caption" color={colors.muted} style={{ letterSpacing: 1.4 }}>
        {title.toUpperCase()}
      </AppText>
      {children}
    </View>
  );
}

export default function Gallery() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('Watching');
  const [rating, setRating] = useState<number | null>(3.5);
  const toast = useToast();
  const [seg, setSeg] = useState<'a' | 'b'>('a');
  const [sheet, setSheet] = useState(false);
  const hollow = media[0]!;
  const progress = seriesProgress(hollow, events);
  const rec = recommendations[0]!;
  const sender = friends.find((f) => f.id === rec.fromId)?.name ?? 'A friend';

  return (
    <ScrollView
      contentContainerStyle={{
        padding: space.s24,
        paddingTop: insets.top + space.s24,
        paddingBottom: insets.bottom + space.s48,
        gap: space.s32,
      }}
    >
      <AppText variant="display">Gallery</AppText>

      <Section title="Poster card">
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.s12 }}>
          <PosterCard title={media[1]!.title} color={media[1]!.posterColor} width={120} />
          <PosterCard title={media[2]!.title} color={media[2]!.posterColor} width={90} />
          <PosterCard title={hollow.title} color={hollow.posterColor} width={60} />
          <PosterCard
            title="Broken image"
            color="#4F4A2F"
            width={90}
            uri="https://invalid.example/x.jpg"
          />
        </View>
      </Section>

      <Section title="Buttons">
        <View style={{ flexDirection: 'row', gap: space.s12 }}>
          <Button label={`Mark E${progress.next?.episode ?? '-'} watched`} />
          <Button label="Recommend" variant="ghost" />
          <Button label="Disabled" disabled />
        </View>
      </Section>

      <Section title="Status chips">
        <View style={{ flexDirection: 'row', gap: space.s8 }}>
          {STATUSES.map((s) => (
            <Chip key={s} label={s} selected={status === s} onPress={() => setStatus(s)} />
          ))}
        </View>
      </Section>

      <Section title="Rating (tap the left or right half of a star)">
        <Rating value={rating} onChange={setRating} />
        <AppText variant="caption" color={colors.muted}>
          {rating ? `${rating} out of 5` : 'Not rated'}
        </AppText>
      </Section>

      <Section title="Progress">
        <AppText variant="caption" color={colors.muted}>
          {hollow.title} · {progress.watched} of {progress.total} · next S{progress.next?.season}E
          {progress.next?.episode}
        </AppText>
        <ProgressBar value={progress.fraction} label="Series progress" />
      </Section>

      <Section title="Recommendation note">
        <NoteCard message={rec.message} from={sender} />
      </Section>

      <Section title="Empty state">
        <EmptyState
          title="Nothing here yet"
          body={`${library.length} titles are on the shelf, but none match these filters.`}
          actionLabel="Clear filters"
          onAction={() => {}}
        />
      </Section>

      <Section title="Avatar, segmented control">
        <View style={{ flexDirection: 'row', gap: space.s12 }}>
          {friends.map((f) => (
            <Avatar key={f.id} name={f.name} color={f.color} />
          ))}
        </View>
        <SegmentedControl
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'a', label: 'Titles' },
            { value: 'b', label: 'Lists' },
          ]}
        />
      </Section>

      <Section title="Toast and sheet">
        <View style={{ flexDirection: 'row', gap: space.s12 }}>
          <Button
            label="Show toast"
            variant="ghost"
            onPress={() =>
              toast.show({ message: 'Added to Watching', actionLabel: 'Undo', onAction: () => {} })
            }
          />
          <Button label="Open sheet" variant="ghost" onPress={() => setSheet(true)} />
        </View>
        <Sheet visible={sheet} onClose={() => setSheet(false)} title="Sheet">
          <SheetOption title="Option" subtitle="Supporting line" onPress={() => setSheet(false)} />
        </Sheet>
      </Section>

      <Section title="Loading and error">
        <Skeleton height={20} width="60%" />
        <Skeleton height={90} />
        <ErrorState onRetry={() => {}} />
      </Section>
    </ScrollView>
  );
}
