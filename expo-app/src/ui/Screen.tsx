import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { colors, hit, space, TAB_BAR_HEIGHT } from './tokens';

type Props = {
  title?: string;
  kicker?: string;
  back?: boolean;
  tab?: boolean; // reserve room for the tab bar
  right?: ReactNode;
  scroll?: boolean;
  children: ReactNode;
};

export function Screen({ title, kicker, back, tab, right, scroll = true, children }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const bottom = insets.bottom + (tab ? TAB_BAR_HEIGHT : 0) + space.s32;
  const header = (
    <View style={{ gap: space.s4 }}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={{ minHeight: hit, justifyContent: 'center', alignSelf: 'flex-start' }}
        >
          <AppText variant="label" color={colors.burgundyLit}>
            ‹ Back
          </AppText>
        </Pressable>
      ) : null}
      {kicker ? (
        <AppText variant="caption" color={colors.muted} style={{ letterSpacing: 1.2 }}>
          {kicker.toUpperCase()}
        </AppText>
      ) : null}
      {title || right ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: space.s12,
          }}
        >
          {title ? (
            <AppText
              variant="display"
              style={{ flex: 1, fontSize: 32, lineHeight: 36 }}
              accessibilityRole="header"
            >
              {title}
            </AppText>
          ) : (
            <View />
          )}
          {right}
        </View>
      ) : null}
    </View>
  );
  if (!scroll) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          paddingTop: insets.top + space.s8,
          paddingHorizontal: space.s20,
        }}
      >
        {header}
        <View style={{ flex: 1, paddingTop: space.s16 }}>{children}</View>
      </View>
    );
  }
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + space.s8,
        paddingHorizontal: space.s20,
        paddingBottom: bottom,
        gap: space.s16,
      }}
      keyboardShouldPersistTaps="handled"
    >
      {header}
      {children}
    </ScrollView>
  );
}
