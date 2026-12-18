import { useHistory, useSettings } from '@/data/hooks';
import { deviceTimeZone, formatDay } from '@/domain/dates';
import { eventLabel, groupByMonth } from '@/domain/history';
import { AppText, PosterCard, QueryBoundary, Screen, colors, space } from '@/ui';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { SectionList, View } from 'react-native';

export default function History() {
  const router = useRouter();
  const history = useHistory();
  const tz = useSettings().data?.tz ?? deviceTimeZone();
  const sections = useMemo(() => groupByMonth(history.data ?? [], tz), [history.data, tz]);
  return (
    <Screen back scroll={false} title="History">
      <QueryBoundary
        query={history}
        isEmpty={(d) => d.length === 0}
        empty={{
          title: 'Nothing watched yet',
          body: 'Titles you mark as watched appear here, newest first.',
          actionLabel: 'Find a title',
          onAction: () => router.push('/search'),
        }}
      >
        {() => (
          <SectionList
            sections={sections}
            keyExtractor={(i) => i.event.id}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={{ paddingBottom: 48 }}
            renderSectionHeader={({ section }) => (
              <AppText variant="title" style={{ marginTop: space.s24, marginBottom: space.s8 }}>
                {section.label}
              </AppText>
            )}
            renderItem={({ item }) => (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: space.s12,
                  paddingVertical: space.s8,
                }}
              >
                <PosterCard
                  title={item.media.title}
                  color={item.media.posterColor}
                  width={44}
                  onPress={() =>
                    router.push({ pathname: '/media/[id]', params: { id: item.media.id } })
                  }
                />
                <View style={{ flex: 1 }}>
                  <AppText>{item.media.title}</AppText>
                  <AppText variant="caption" color={colors.muted}>
                    {eventLabel(item)}
                  </AppText>
                </View>
                <AppText variant="caption" color={colors.muted}>
                  {formatDay(item.event.watchedAt, tz)}
                </AppText>
              </View>
            )}
          />
        )}
      </QueryBoundary>
    </Screen>
  );
}
