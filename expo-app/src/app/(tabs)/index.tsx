import { useEvents, useLibrary, useRecs } from '@/data/hooks';
import { useSession } from '@/data/session';
import type { RecItem } from '@/domain/types';
import { NowWatchingCard } from '@/features/home/NowWatchingCard';
import { RecCard } from '@/features/recs/RecCard';
import { RespondSheet, type RespondKind } from '@/features/recs/RespondSheet';
import { AppText, Chip, PosterCard, QueryBoundary, Screen, colors, space } from '@/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function Home() {
  const router = useRouter();
  const name = useSession((s) => s.session?.user.name ?? '');
  const library = useLibrary();
  const events = useEvents();
  const recs = useRecs();
  const [responding, setResponding] = useState<{ rec: RecItem; kind: RespondKind } | null>(null);

  const open = (id: string) => router.push({ pathname: '/media/[id]', params: { id } });
  const incoming = recs.data?.find((r) => r.toId === 'u_me' && r.status === 'sent');

  return (
    <Screen
      tab
      kicker={new Date().toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })}
      title={`${greeting()}, ${name}.`}
      right={<Chip label="Search" onPress={() => router.push('/search')} />}
    >
      <QueryBoundary
        query={library}
        isEmpty={(d) => d.length === 0}
        empty={{
          title: 'Your shelf is empty',
          body: 'Search for a film or series to start your journal.',
          actionLabel: 'Find a title',
          onAction: () => router.push('/search'),
        }}
      >
        {(items) => {
          const watching = items.filter(
            (i) => i.status === 'watching' && i.media.type === 'series',
          );
          const want = items.filter((i) => i.status === 'want');
          const lastSeen = new Map<string, string>();
          for (const e of events.data ?? []) {
            const prev = lastSeen.get(e.mediaId);
            if (!prev || e.watchedAt > prev) lastSeen.set(e.mediaId, e.watchedAt);
          }
          const finished = items
            .filter((i) => i.status === 'finished')
            .sort((a, b) =>
              (lastSeen.get(b.mediaId) ?? '').localeCompare(lastSeen.get(a.mediaId) ?? ''),
            )
            .slice(0, 3);
          return (
            <View style={{ gap: space.s24 }}>
              {watching.length ? (
                <View style={{ gap: space.s12 }}>
                  {watching.slice(0, 2).map((i) => (
                    <NowWatchingCard key={i.mediaId} item={i} events={events.data ?? []} />
                  ))}
                </View>
              ) : (
                <View style={{ gap: space.s8 }}>
                  <AppText color={colors.muted}>
                    Nothing in progress. Start a series from your watchlist.
                  </AppText>
                </View>
              )}

              {want.length ? (
                <View style={{ gap: space.s12 }}>
                  <AppText variant="title">Up next on your shelf</AppText>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: space.s12 }}
                  >
                    {want.slice(0, 8).map((i) => (
                      <PosterCard
                        key={i.mediaId}
                        title={i.media.title}
                        color={i.media.posterColor}
                        width={88}
                        onPress={() => open(i.mediaId)}
                      />
                    ))}
                  </ScrollView>
                </View>
              ) : null}

              {incoming ? (
                <View style={{ gap: space.s12 }}>
                  <AppText variant="title">From {incoming.from.name}</AppText>
                  <RecCard
                    rec={incoming}
                    direction="received"
                    onRespond={(rec, kind) => setResponding({ rec, kind })}
                  />
                </View>
              ) : null}

              {finished.length ? (
                <View style={{ gap: space.s12 }}>
                  <AppText variant="title">Recently finished</AppText>
                  {finished.map((i) => (
                    <View
                      key={i.mediaId}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: space.s12 }}
                    >
                      <PosterCard
                        title={i.media.title}
                        color={i.media.posterColor}
                        width={44}
                        onPress={() => open(i.mediaId)}
                      />
                      <View style={{ flex: 1 }}>
                        <AppText>{i.media.title}</AppText>
                        <AppText variant="caption" color={colors.muted}>
                          {i.media.type === 'movie' ? 'Film' : 'Series'} · {i.media.year}
                        </AppText>
                      </View>
                      {i.rating ? <AppText color={colors.copper}>★ {i.rating}</AppText> : null}
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          );
        }}
      </QueryBoundary>
      <RespondSheet
        rec={responding?.rec ?? null}
        kind={responding?.kind ?? null}
        onClose={() => setResponding(null)}
      />
    </Screen>
  );
}
