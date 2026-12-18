import { useLibrary } from '@/data/hooks';
import { ListsView } from '@/features/library/ListsView';
import { TitlesView } from '@/features/library/TitlesView';
import {
  Chip,
  PosterGridSkeleton,
  QueryBoundary,
  Screen,
  SegmentedControl,
  TAB_BAR_HEIGHT,
  space,
} from '@/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

export default function Library() {
  const router = useRouter();
  const library = useLibrary();
  const [seg, setSeg] = useState<'titles' | 'lists'>('titles');
  return (
    <Screen
      tab={seg === 'lists'}
      scroll={seg === 'lists'}
      title="Library"
      right={<Chip label="Add" onPress={() => router.push('/search')} />}
    >
      <View
        style={{
          flex: seg === 'titles' ? 1 : undefined,
          gap: space.s12,
          marginBottom: seg === 'titles' ? TAB_BAR_HEIGHT : 0,
        }}
      >
        <SegmentedControl
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'titles', label: 'Titles' },
            { value: 'lists', label: 'Lists' },
          ]}
        />
        {seg === 'lists' ? (
          <ListsView />
        ) : (
          <View style={{ flex: 1 }}>
            <QueryBoundary
              query={library}
              skeleton={<PosterGridSkeleton />}
              isEmpty={(d) => d.length === 0}
              empty={{
                title: 'Your library is empty',
                body: 'Add a title and it will live here.',
                actionLabel: 'Find a title',
                onAction: () => router.push('/search'),
              }}
            >
              {(items) => <TitlesView items={items} />}
            </QueryBoundary>
          </View>
        )}
      </View>
    </Screen>
  );
}
