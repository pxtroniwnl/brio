import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeOutUp, SlideInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { Text } from '../components/Text';
import { colors, radius, space } from '../tokens';

interface ToastState {
  message: string | null;
  id: number;
  show: (message: string) => void;
  hide: () => void;
}

const useToast = create<ToastState>((set) => ({
  message: null,
  id: 0,
  show: (message) => set((s) => ({ message, id: s.id + 1 })),
  hide: () => set({ message: null }),
}));

/** Shows a short confirmation at the top ("Rutina guardada"). */
export const toast = (message: string) => useToast.getState().show(message);

/** Mounted once in the root layout. */
export function ToastHost() {
  const { message, id, hide } = useToast();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(hide, 2200);
    return () => clearTimeout(t);
  }, [message, id, hide]);
  if (!message) return null;
  return (
    <Animated.View
      key={id}
      entering={SlideInUp.springify().damping(16)}
      exiting={FadeOutUp}
      style={[styles.toast, { top: insets.top + space.s }]}
      accessibilityLiveRegion="polite"
    >
      <Ionicons name="checkmark-circle" size={20} color={colors.sobrePrincipal} />
      <Text variant="cuerpoFuerte" color={colors.sobrePrincipal}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    backgroundColor: colors.principal,
    paddingHorizontal: space.l,
    paddingVertical: space.m,
    borderRadius: radius.pill,
    zIndex: 100,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
