import { useFriends, usePeople, useRequests, useSocialMutations } from '@/data/hooks';
import { useDebounced } from '@/lib/useDebounced';
import {
  AppText,
  Avatar,
  Button,
  Chip,
  Field,
  QueryBoundary,
  RowSkeleton,
  colors,
  space,
  useToast,
} from '@/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

const RELATION = {
  friend: 'Friends',
  pending_out: 'Requested',
  pending_in: 'Wants to connect',
  none: '',
} as const;

export function FriendsPanel() {
  const router = useRouter();
  const toast = useToast();
  const friends = useFriends();
  const requests = useRequests();
  const { sendRequest, respond } = useSocialMutations();
  const [q, setQ] = useState('');
  const dq = useDebounced(q, 250);
  const people = usePeople(dq);
  const incoming = (requests.data ?? []).filter((r) => r.to.id === 'u_me');

  return (
    <View style={{ gap: space.s24 }}>
      <Field
        placeholder="Find people by name or handle"
        value={q}
        onChangeText={setQ}
        autoCapitalize="none"
      />
      {dq.trim() ? (
        <QueryBoundary
          query={people}
          skeleton={<RowSkeleton count={2} />}
          isEmpty={(d) => d.length === 0}
          empty={{ title: 'No one found', body: `Nobody matches “${dq}”.` }}
        >
          {(list) => (
            <View style={{ gap: space.s12 }}>
              {list.map(({ user, relation }) => (
                <View
                  key={user.id}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: space.s12 }}
                >
                  <Avatar name={user.name} color={user.color} />
                  <View style={{ flex: 1 }}>
                    <AppText>{user.name}</AppText>
                    <AppText variant="caption" color={colors.muted}>
                      @{user.handle}
                    </AppText>
                  </View>
                  {relation === 'none' ? (
                    <Chip
                      label="Add"
                      onPress={() =>
                        sendRequest.mutate(user.id, {
                          onSuccess: () => toast.show({ message: `Request sent to ${user.name}` }),
                        })
                      }
                    />
                  ) : (
                    <AppText variant="caption" color={colors.muted}>
                      {RELATION[relation]}
                    </AppText>
                  )}
                </View>
              ))}
            </View>
          )}
        </QueryBoundary>
      ) : null}

      {incoming.length ? (
        <View style={{ gap: space.s12 }}>
          <AppText variant="title">Requests</AppText>
          {incoming.map((r) => (
            <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s12 }}>
              <Avatar name={r.from.name} color={r.from.color} />
              <View style={{ flex: 1 }}>
                <AppText>{r.from.name}</AppText>
                <AppText variant="caption" color={colors.muted}>
                  @{r.from.handle}
                </AppText>
              </View>
              <Button
                label="Accept"
                onPress={() =>
                  respond.mutate(
                    { id: r.id, accept: true },
                    {
                      onSuccess: () =>
                        toast.show({ message: `You and ${r.from.name} are friends` }),
                    },
                  )
                }
              />
              <Button
                label="Decline"
                variant="ghost"
                onPress={() => respond.mutate({ id: r.id, accept: false })}
              />
            </View>
          ))}
        </View>
      ) : null}

      <View style={{ gap: space.s12 }}>
        <AppText variant="title">Your friends</AppText>
        <QueryBoundary
          query={friends}
          skeleton={<RowSkeleton count={3} />}
          isEmpty={(d) => d.length === 0}
          empty={{ title: 'No friends yet', body: 'Search above to find people you know.' }}
        >
          {(list) =>
            list.map((f) => (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                accessibilityLabel={f.name}
                onPress={() => router.push({ pathname: '/friend/[id]', params: { id: f.id } })}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: space.s12,
                  minHeight: 52,
                }}
              >
                <Avatar name={f.name} color={f.color} />
                <View style={{ flex: 1 }}>
                  <AppText>{f.name}</AppText>
                  <AppText variant="caption" color={colors.muted}>
                    @{f.handle}
                  </AppText>
                </View>
                <AppText color={colors.muted}>›</AppText>
              </Pressable>
            ))
          }
        </QueryBoundary>
      </View>
    </View>
  );
}
