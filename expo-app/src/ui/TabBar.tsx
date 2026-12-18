import { useRecs, useRequests } from '@/data/hooks';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { colors, space, TAB_BAR_HEIGHT } from './tokens';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** Text-only tab bar. Expo Router owns the state; this only draws it. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { data: requests } = useRequests();
  const { data: recs } = useRecs();
  const badge =
    (requests?.filter((r) => r.to.id === 'u_me').length ?? 0) +
    (recs?.filter((r) => r.toId === 'u_me' && r.status === 'sent').length ?? 0);

  return (
    <View
      style={[styles.bar, { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const label = descriptors[route.key]?.options.title ?? route.name;
        const count = route.name === 'friends' ? badge : 0;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={count ? `${label}, ${count} new` : label}
            onPress={() => {
              const e = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !e.defaultPrevented) navigateToTab(route.key);
            }}
            style={[styles.tab, focused && styles.active]}
          >
            <AppText
              variant="caption"
              color={focused ? colors.ivory : colors.muted}
              style={focused ? { fontWeight: '700' } : undefined}
            >
              {label}
            </AppText>
            {count ? (
              <View style={styles.badge}>
                <AppText style={{ fontSize: 11, lineHeight: 14 }}>{count}</AppText>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s4,
  },
  active: { boxShadow: `inset 0 2px 0 ${colors.copper}` },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    backgroundColor: colors.burgundy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
