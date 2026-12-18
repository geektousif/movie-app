import { env } from '@/config/env';
import { useAuth, useSettings, useUpdateSettings } from '@/data/hooks';
import { resetMock } from '@/data/mock/store';
import { queryClient } from '@/data/queryClient';
import { useSession } from '@/data/session';
import {
  AppText,
  Avatar,
  Button,
  ConfirmSheet,
  QueryBoundary,
  Screen,
  SegmentedControl,
  colors,
  space,
  useToast,
} from '@/ui';
import { useState } from 'react';
import { Switch, View } from 'react-native';

function Toggle({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.s12 }}>
      <View style={{ flex: 1 }}>
        <AppText>{label}</AppText>
        <AppText variant="caption" color={colors.muted}>
          {hint}
        </AppText>
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.burgundy, false: colors.line }}
        thumbColor={colors.ivory}
      />
    </View>
  );
}

export default function Settings() {
  const settings = useSettings();
  const update = useUpdateSettings();
  const { logout, deleteAccount } = useAuth();
  const user = useSession((s) => s.session?.user);
  const toast = useToast();
  const [confirm, setConfirm] = useState<'delete' | 'reset' | null>(null);

  return (
    <Screen back title="Settings">
      {user ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s16 }}>
          <Avatar name={user.name} color={user.color} size={56} />
          <View>
            <AppText variant="title">{user.name}</AppText>
            <AppText color={colors.muted}>{user.email}</AppText>
          </View>
        </View>
      ) : null}
      <QueryBoundary query={settings}>
        {(s) => (
          <View style={{ gap: space.s16 }}>
            <AppText variant="title">Privacy</AppText>
            <View style={{ gap: space.s8 }}>
              <AppText variant="caption" color={colors.muted}>
                Who can see your profile
              </AppText>
              <SegmentedControl
                value={s.profileVisibility}
                onChange={(v) => update.mutate({ profileVisibility: v })}
                options={[
                  { value: 'everyone', label: 'Everyone' },
                  { value: 'friends', label: 'Friends' },
                  { value: 'private', label: 'Only me' },
                ]}
              />
            </View>
            <Toggle
              label="Show my ratings to friends"
              hint="Friends can see the stars you give"
              value={s.showRatings}
              onChange={(v) => update.mutate({ showRatings: v })}
            />
            <Toggle
              label="Share my activity"
              hint="Friends see what you finish and start"
              value={s.showActivity}
              onChange={(v) => update.mutate({ showActivity: v })}
            />
            <AppText variant="caption" color={colors.muted}>
              Time zone: {s.tz}. Used to place watches in the right month.
            </AppText>
          </View>
        )}
      </QueryBoundary>
      <View style={{ gap: space.s8 }}>
        <AppText variant="title">Account</AppText>
        <Button label="Sign out" variant="ghost" fullWidth onPress={() => void logout()} />
        {env.useMock ? (
          <Button
            label="Reset demo data"
            variant="ghost"
            fullWidth
            onPress={() => setConfirm('reset')}
          />
        ) : null}
        <Button
          label="Delete account"
          variant="ghost"
          fullWidth
          onPress={() => setConfirm('delete')}
        />
      </View>
      <AppText variant="caption" color={colors.muted}>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </AppText>
      <ConfirmSheet
        visible={confirm === 'delete'}
        title="Delete your account?"
        body="Your library, history, lists and recommendations will be removed."
        confirmLabel="Delete account"
        onClose={() => setConfirm(null)}
        onConfirm={() => void deleteAccount()}
      />
      <ConfirmSheet
        visible={confirm === 'reset'}
        title="Reset demo data?"
        body="Restores the sample library, lists and friends."
        confirmLabel="Reset"
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          resetMock();
          void queryClient.invalidateQueries();
          toast.show({ message: 'Demo data restored' });
        }}
      />
    </Screen>
  );
}
