import { useAuth, useFriends, useLibrary } from '@/data/hooks';
import { useSession } from '@/data/session';
import { AppText, Avatar, Screen, colors, space } from '@/ui';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

function Row({ label, hint, onPress }: { label: string; hint?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: colors.line,
      }}
    >
      <View>
        <AppText>{label}</AppText>
        {hint ? (
          <AppText variant="caption" color={colors.muted}>
            {hint}
          </AppText>
        ) : null}
      </View>
      <AppText color={colors.muted}>›</AppText>
    </Pressable>
  );
}

export default function Profile() {
  const router = useRouter();
  const user = useSession((s) => s.session?.user);
  const { logout } = useAuth();
  const library = useLibrary();
  const friends = useFriends();
  if (!user) return null;
  return (
    <Screen tab title="Profile">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s16 }}>
        <Avatar name={user.name} color={user.color} size={64} />
        <View>
          <AppText variant="title">{user.name}</AppText>
          <AppText color={colors.muted}>@{user.handle}</AppText>
          <AppText variant="caption" color={colors.muted}>
            {library.data?.length ?? '–'} titles · {friends.data?.length ?? '–'} friends
          </AppText>
        </View>
      </View>
      <View>
        <Row
          label="Viewing history"
          hint="Everything you’ve watched, by month"
          onPress={() => router.push('/history')}
        />
        <Row
          label="Settings"
          hint="Profile, privacy and account"
          onPress={() => router.push('/settings')}
        />
        {__DEV__ ? (
          <Row
            label="Component gallery"
            hint="Development only"
            onPress={() => router.push('/gallery')}
          />
        ) : null}
        <Row label="Sign out" onPress={() => void logout()} />
      </View>
    </Screen>
  );
}
