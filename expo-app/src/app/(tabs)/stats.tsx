import { useHistory, useRecap } from '@/data/hooks';
import { MonthBars } from '@/features/recap/MonthBars';
import {
  AppText,
  Button,
  Chip,
  PosterCard,
  QueryBoundary,
  Screen,
  Skeleton,
  colors,
  space,
} from '@/ui';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

function Perforation() {
  return (
    <View style={{ height: 1, overflow: 'hidden', marginVertical: space.s24 }}>
      <View
        style={{ height: 3, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border }}
      />
    </View>
  );
}

export default function Stats() {
  const router = useRouter();
  const history = useHistory();
  const years = useMemo(() => {
    const ys = new Set((history.data ?? []).map((h) => new Date(h.event.watchedAt).getFullYear()));
    ys.add(new Date().getFullYear());
    return [...ys].sort((a, b) => b - a);
  }, [history.data]);
  const [picked, setPicked] = useState<number | null>(null);
  const year = picked ?? years[0] ?? new Date().getFullYear();
  const recap = useRecap(year);

  return (
    <Screen tab kicker={`Your ${year}`} title="Recap">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: space.s8 }}
      >
        {years.map((y) => (
          <Chip key={y} label={String(y)} selected={y === year} onPress={() => setPicked(y)} />
        ))}
      </ScrollView>
      <QueryBoundary
        query={recap}
        skeleton={
          <View style={{ gap: space.s16 }}>
            <Skeleton height={90} />
            <Skeleton height={60} />
            <Skeleton height={110} />
          </View>
        }
        isEmpty={(r) => r.byMonth.every((n) => n === 0)}
        empty={{
          title: `Nothing logged in ${year}`,
          body: 'Mark something as watched and your recap will fill in.',
          actionLabel: 'Find a title',
          onAction: () => router.push('/search'),
        }}
      >
        {(r) => (
          <View>
            <AppText variant="stat" style={{ fontSize: 88, lineHeight: 90 }}>
              {r.films}
            </AppText>
            <AppText>
              films watched, plus <AppText color={colors.copper}>{r.seriesFinished}</AppText> series
              finished
            </AppText>
            <Perforation />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <AppText variant="stat" style={{ fontSize: 40, lineHeight: 44 }}>
                  {r.episodes}
                </AppText>
                <AppText variant="caption" color={colors.muted}>
                  episodes
                </AppText>
              </View>
              <View>
                <AppText variant="stat" style={{ fontSize: 40, lineHeight: 44 }}>
                  {r.hours} h
                </AppText>
                <AppText variant="caption" color={colors.muted}>
                  estimated viewing time
                </AppText>
              </View>
            </View>
            <Perforation />
            <AppText variant="title" style={{ marginBottom: space.s12 }}>
              By month
            </AppText>
            <MonthBars values={r.byMonth} />
            <AppText variant="title" style={{ marginTop: space.s24, marginBottom: space.s12 }}>
              Favourite genres
            </AppText>
            <View style={{ gap: space.s12 }}>
              {r.genres.map((g) => (
                <View key={g.genre} style={{ gap: space.s4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <AppText>{g.genre}</AppText>
                    <AppText color={colors.muted} style={{ fontVariant: ['tabular-nums'] }}>
                      {Math.round(g.share * 100)}%
                    </AppText>
                  </View>
                  <View style={{ height: 3, backgroundColor: colors.line, borderRadius: 2 }}>
                    <View
                      style={{
                        width: `${Math.round(g.share * 100)}%`,
                        height: 3,
                        backgroundColor: colors.copper,
                        borderRadius: 2,
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
            {r.topRated.length ? (
              <>
                <AppText variant="title" style={{ marginTop: space.s24, marginBottom: space.s12 }}>
                  Top rated
                </AppText>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: space.s12 }}
                >
                  {r.topRated.map((t) => (
                    <View key={t.media.id} style={{ width: 84, gap: space.s4 }}>
                      <PosterCard
                        title={t.media.title}
                        color={t.media.posterColor}
                        width={84}
                        onPress={() =>
                          router.push({ pathname: '/media/[id]', params: { id: t.media.id } })
                        }
                      />
                      <AppText variant="caption" color={colors.copper}>
                        ★ {t.rating}
                      </AppText>
                    </View>
                  ))}
                </ScrollView>
              </>
            ) : null}
            <View style={{ marginTop: space.s32 }}>
              <Button
                label="See full history"
                variant="ghost"
                fullWidth
                onPress={() => router.push('/history')}
              />
            </View>
          </View>
        )}
      </QueryBoundary>
    </Screen>
  );
}
