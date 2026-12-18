import { useLists } from '@/data/hooks';
import { AppText, Button, PosterCard, QueryBoundary, colors, space } from '@/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { CreateListSheet } from '../lists/ListSheets';

export function ListsView() {
  const router = useRouter();
  const lists = useLists();
  const [creating, setCreating] = useState(false);
  return (
    <View style={{ gap: space.s16 }}>
      <Button label="New list" variant="ghost" onPress={() => setCreating(true)} />
      <QueryBoundary
        query={lists}
        isEmpty={(d) => d.length === 0}
        empty={{
          title: 'No lists yet',
          body: 'Group titles by mood, friend or season.',
          actionLabel: 'Create a list',
          onAction: () => setCreating(true),
        }}
      >
        {(data) => (
          <View style={{ gap: space.s12 }}>
            {data.map((l) => (
              <Pressable
                key={l.id}
                accessibilityRole="button"
                accessibilityLabel={l.name}
                onPress={() => router.push({ pathname: '/list/[id]', params: { id: l.id } })}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 4,
                  padding: space.s12,
                  gap: space.s8,
                }}
              >
                <AppText variant="title">{l.name}</AppText>
                <AppText variant="caption" color={colors.muted}>
                  {l.items.length} titles · {l.visibility === 'private' ? 'Private' : 'Friends'}
                </AppText>
                <View style={{ flexDirection: 'row', gap: space.s8 }}>
                  {l.items.slice(0, 5).map((i) => (
                    <PosterCard
                      key={i.mediaId}
                      title={i.media.title}
                      color={i.media.posterColor}
                      width={52}
                    />
                  ))}
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </QueryBoundary>
      <CreateListSheet
        visible={creating}
        onClose={() => setCreating(false)}
        onCreated={(id) => router.push({ pathname: '/list/[id]', params: { id } })}
      />
    </View>
  );
}
