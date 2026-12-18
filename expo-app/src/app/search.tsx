import { useLibrary, useSearch } from '@/data/hooks';
import type { Media, SearchFilters } from '@/domain/types';
import { SEARCH_GENRES } from '@/features/search/genres';
import { AddSheet } from '@/features/tracking/AddSheet';
import { useDebounced } from '@/lib/useDebounced';
import {
  AppText,
  Chip,
  Field,
  MediaRow,
  QueryBoundary,
  RowSkeleton,
  Screen,
  colors,
  space,
} from '@/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

const STATUS_LABEL = {
  want: 'Want',
  watching: 'Watching',
  finished: 'Watched',
  dropped: 'Dropped',
} as const;

export default function Search() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [type, setType] = useState<SearchFilters['type']>('all');
  const [genre, setGenre] = useState<string | null>(null);
  const [adding, setAdding] = useState<Media | null>(null);
  const dq = useDebounced(q, 300);
  const results = useSearch({ query: dq, type, genre });
  const library = useLibrary();
  const status = new Map((library.data ?? []).map((e) => [e.mediaId, e.status] as const));

  return (
    <Screen back title="Search">
      <Field
        autoFocus
        placeholder="Films and series"
        value={q}
        onChangeText={setQ}
        returnKeyType="search"
        autoCapitalize="none"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: space.s8 }}
      >
        <Chip label="All" selected={type === 'all'} onPress={() => setType('all')} />
        <Chip label="Films" selected={type === 'movie'} onPress={() => setType('movie')} />
        <Chip label="Series" selected={type === 'series'} onPress={() => setType('series')} />
        {SEARCH_GENRES.map((g) => (
          <Chip
            key={g}
            label={g}
            selected={genre === g}
            onPress={() => setGenre(genre === g ? null : g)}
          />
        ))}
      </ScrollView>
      <AppText variant="caption" color={colors.muted}>
        {dq.trim() ? 'Results' : 'Popular right now'}
      </AppText>
      <QueryBoundary
        query={results}
        skeleton={<RowSkeleton />}
        isEmpty={(d) => d.length === 0}
        empty={{
          title: 'No matches',
          body: `Nothing found for “${dq}”. Try a title, a director or a genre.`,
        }}
      >
        {(list) => (
          <View style={{ gap: space.s16 }}>
            {list.map((m) => {
              const s = status.get(m.id);
              return (
                <MediaRow
                  key={m.id}
                  media={m}
                  onPress={() => router.push({ pathname: '/media/[id]', params: { id: m.id } })}
                  right={
                    s ? (
                      <Chip label={STATUS_LABEL[s]} selected />
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${m.title}`}
                        onPress={() => setAdding(m)}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 22,
                          borderWidth: 1,
                          borderColor: colors.border,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <AppText style={{ fontSize: 22, lineHeight: 26 }}>+</AppText>
                      </Pressable>
                    )
                  }
                />
              );
            })}
          </View>
        )}
      </QueryBoundary>
      <AddSheet media={adding} visible={!!adding} onClose={() => setAdding(null)} />
    </Screen>
  );
}
