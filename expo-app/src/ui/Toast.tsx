import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { colors, hit, radius, space, TAB_BAR_HEIGHT } from './tokens';

type ToastOptions = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
};
type Active = ToastOptions & { id: number };
const ToastContext = createContext<{ show: (o: ToastOptions) => void }>({ show: () => {} });

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Active | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);
  const insets = useSafeAreaInsets();

  const dismiss = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback((o: ToastOptions) => {
    if (timer.current) clearTimeout(timer.current);
    counter.current += 1;
    setToast({ ...o, id: counter.current });
    void AccessibilityInfo.announceForAccessibility(o.message);
    timer.current = setTimeout(() => setToast(null), o.duration ?? (o.actionLabel ? 6000 : 4000));
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          key={toast.id}
          entering={FadeInDown.duration(180)}
          exiting={FadeOut.duration(150)}
          accessibilityLiveRegion="polite"
          style={[styles.toast, { bottom: insets.bottom + TAB_BAR_HEIGHT + space.s16 }]}
        >
          <AppText variant="label" style={{ flex: 1 }}>
            {toast.message}
          </AppText>
          {toast.actionLabel ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                toast.onAction?.();
                dismiss();
              }}
              style={{ minHeight: hit, justifyContent: 'center', paddingLeft: space.s16 }}
            >
              <AppText variant="label" color={colors.copper} style={{ fontWeight: '700' }}>
                {toast.actionLabel}
              </AppText>
            </Pressable>
          ) : null}
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: space.s16,
    right: space.s16,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.s16,
    backgroundColor: colors.raised,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
