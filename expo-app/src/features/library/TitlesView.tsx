import type { LibraryItem, WatchStatus } from '@/domain/types';
import {
  AppText,
  Chip,
  EmptyState,
  MediaRow,
  PosterCard,
  Sheet,
  SheetOption,
  colors,
  space,
} from '@/ui';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';

type StatusFilter = 'all' | WatchStatus;
type Sort = 'recent' | 'title' | 'rating' | 'year';
const STATUS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'want', label: 'Want' },
  { value: 'watching', label: 'Watching' },
  { value: 'finished', label: 'Watched' },
  { value: 'dropped', label: 'Dropped' },
];
const SORTS: { value: Sort; label: string }[] = [
  { value: 'recent', label: 'Recently added' },
  { value: 'title', label: 'Title' },
  { value: 'rating', label: 'Rating' },
  { value: 'year', label: 'Year' },
];

export function TitlesView({ items }: { items: LibraryItem[] }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [genre, setGenre] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('recent');
  const [grid, setGrid] = useState(true);
  const [sheet, setSheet] = useState<'sort' | 'genre' | null>(null);

  const genres = useMemo(() => [...new Set(items.flatMap((i) => i.media.genres))].sort(), [items]);
  const shown = useMemo(() => {
    const f = items.filter(
      (i) =>
        (status === 'all' || i.status === status) && (!genre || i.media.genres.includes(genre)),
    );
    const by: Record<Sort, (a: LibraryItem, b: LibraryItem) => number> = {
      recent: (a, b) => b.addedAt.localeCompare(a.addedAt),
      title: (a, b) => a.media.title.localeCompare(b.media.title),
      rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1),
      year: (a, b) => b.media.year - a.media.year,
    };
    return [...f].sort(by[sort]);
  }, [items, status, genre, sort]);

  const cols = width >= 900 ? 6 : width >= 600 ? 4 : 3;
  const gap = space.s12;
  const poster = Math.floor((Math.min(width, 1100) - space.s20 * 2 - gap * (cols - 1)) / cols);
  const count = (s: StatusFilter) =>
    s === 'all' ? items.length : items.filter((i) => i.status === s).length;
  const open = (id: string) => router.push({ pathname: '/media/[id]', params: { id } });

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: space.s8, paddingBottom: space.s12 }}
      >
        {STATUS.map((s) => (
          <Chip
            key={s.value}
            label={`${s.label} ${count(s.value)}`}
            selected={status === s.value}
            onPress={() => setStatus(s.value)}
          />
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: space.s8, paddingBottom: space.s12 }}>
        <Chip label={genre ?? 'Genre'} selected={!!genre} onPress={() => setSheet('genre')} />
        <Chip
          label={`Sort: ${SORTS.find((s) => s.value === sort)!.label}`}
          onPress={() => setSheet('sort')}
        />
        <View style={{ flex: 1 }} />
        <Chip label={grid ? 'List' : 'Grid'} onPress={() => setGrid((g) => !g)} />
      </View>
      {shown.length === 0 ? (
        <EmptyState
          title="Nothing matches"
          body="No titles fit these filters."
          actionLabel="Clear filters"
          onAction={() => {
            setStatus('all');
            setGenre(null);
          }}
        />
      ) : grid ? (
        <FlashList
          key={`grid-${cols}`}
          data={shown}
          numColumns={cols}
          keyExtractor={(i) => i.mediaId}
          renderItem={({ item }) => (
            <View style={{ width: poster, marginBottom: space.s16, marginLeft: 0 }}>
              <PosterCard
                title={item.media.title}
                color={item.media.posterColor}
                width={poster}
                onPress={() => open(item.mediaId)}
              />
              <AppText
                variant="caption"
                color={colors.muted}
                numberOfLines={1}
                style={{ marginTop: space.s4 }}
              >
                {item.rating ? `★ ${item.rating} · ` : ''}
                {item.media.year}
              </AppText>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
      ) : (
        <FlashList
          key="list"
          data={shown}
          keyExtractor={(i) => i.mediaId}
          ItemSeparatorComponent={() => <View style={{ height: space.s16 }} />}
          renderItem={({ item }) => (
            <MediaRow
              media={item.media}
              subtitle={`${STATUS.find((s) => s.value === item.status)!.label}${item.rating ? ` · ★ ${item.rating}` : ''} · ${item.media.year}`}
              onPress={() => open(item.mediaId)}
            />
          )}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
      )}
      <Sheet visible={sheet === 'sort'} onClose={() => setSheet(null)} title="Sort by">
        {SORTS.map((s) => (
          <SheetOption
            key={s.value}
            title={s.label}
            selected={sort === s.value}
            onPress={() => {
              setSort(s.value);
              setSheet(null);
            }}
          />
        ))}
      </Sheet>
      <Sheet visible={sheet === 'genre'} onClose={() => setSheet(null)} title="Genre">
        <SheetOption
          title="All genres"
          selected={!genre}
          onPress={() => {
            setGenre(null);
            setSheet(null);
          }}
        />
        {genres.map((g) => (
          <SheetOption
            key={g}
            title={g}
            selected={genre === g}
            onPress={() => {
              setGenre(g);
              setSheet(null);
            }}
          />
        ))}
      </Sheet>
    </View>
  );
}
