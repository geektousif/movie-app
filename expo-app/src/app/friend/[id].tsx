import { useActivity, useFriends, useRecs } from '@/data/hooks';
import { deviceTimeZone, formatDay } from '@/domain/dates';
import { AppText, Avatar, MediaRow, NoteCard, QueryBoundary, Screen, colors, space } from '@/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

const VERB = { finished: 'Finished', started: 'Started', rated: 'Rated' } as const;

export default function FriendProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const friends = useFriends();
  const activity = useActivity(id);
  const recs = useRecs();
  const friend = friends.data?.find((f) => f.id === id);
  const shared = (recs.data ?? []).filter((r) => r.fromId === id || r.toId === id);
  const open = (mid: string) => router.push({ pathname: '/media/[id]', params: { id: mid } });
  return (
    <Screen back>
      {friend ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s16 }}>
          <Avatar name={friend.name} color={friend.color} size={64} />
          <View>
            <AppText variant="display" style={{ fontSize: 30, lineHeight: 34 }}>
              {friend.name}
            </AppText>
            <AppText color={colors.muted}>@{friend.handle}</AppText>
          </View>
        </View>
      ) : null}
      <AppText variant="title">Recent activity</AppText>
      <QueryBoundary
        query={activity}
        isEmpty={(d) => d.length === 0}
        empty={{
          title: 'Nothing shared yet',
          body: 'Their recent activity shows here when they share it.',
        }}
      >
        {(items) => (
          <View style={{ gap: space.s16 }}>
            {items.map((a, i) => (
              <MediaRow
                key={i}
                media={a.media}
                subtitle={`${VERB[a.kind]}${a.rating ? ` · ★ ${a.rating}` : ''} · ${formatDay(a.at, deviceTimeZone())}`}
                onPress={() => open(a.media.id)}
              />
            ))}
          </View>
        )}
      </QueryBoundary>
      {shared.length ? (
        <View style={{ gap: space.s12 }}>
          <AppText variant="title">Between you</AppText>
          {shared.map((r) => (
            <View key={r.id} style={{ gap: space.s8 }}>
              <MediaRow
                media={r.media}
                subtitle={r.fromId === id ? `They sent you this` : `You sent this`}
                onPress={() => open(r.mediaId)}
              />
              <NoteCard message={r.message} from={r.from.name} />
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
