import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

/**
 * Staggered entrance (fade + rise with a spring) for screen sections.
 * Reanimated honours the system "Reduce motion" setting by default.
 */
export function Appear({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 10) * 70).springify().damping(16).mass(0.8)} layout={LinearTransition.springify().damping(18)} style={style}>
      {children}
    </Animated.View>
  );
}
