import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { colors } from '../tokens';

export type BackgroundVariant = 'default' | 'home' | 'routines' | 'progress' | 'profile';

/** Blob positions as fractions of the screen, with color and strength. Kept faint so text stays readable. */
const BLOBS: Record<BackgroundVariant, { x: number; y: number; r: number; color: string; o: number }[]> = {
  default: [
    { x: 0.1, y: 0.05, r: 0.75, color: colors.principal, o: 0.07 },
    { x: 1, y: 0.55, r: 0.7, color: colors.cielo, o: 0.06 },
  ],
  home: [
    { x: 0.15, y: 0.08, r: 0.8, color: colors.principal, o: 0.1 },
    { x: 1, y: 0.45, r: 0.7, color: colors.cielo, o: 0.07 },
    { x: 0.05, y: 0.95, r: 0.7, color: colors.coral, o: 0.06 },
  ],
  routines: [
    { x: 0.9, y: 0.05, r: 0.75, color: colors.cielo, o: 0.09 },
    { x: 0, y: 0.6, r: 0.7, color: colors.principal, o: 0.06 },
  ],
  progress: [
    { x: 0.1, y: 0.1, r: 0.75, color: colors.cielo, o: 0.08 },
    { x: 1, y: 0.7, r: 0.75, color: colors.coral, o: 0.06 },
  ],
  profile: [
    { x: 0.5, y: 0.08, r: 0.8, color: colors.principal, o: 0.1 },
    { x: 0.95, y: 0.85, r: 0.7, color: colors.cielo, o: 0.06 },
  ],
};

/** Faint palette gradients behind a screen that drift slowly (static with Reduce Motion). */
export function ScreenBackground({ variant = 'default' }: { variant?: BackgroundVariant }) {
  const { width, height } = useWindowDimensions();
  const reduce = useReducedMotion();
  const drift = useSharedValue(0);
  useEffect(() => {
    if (!reduce) drift.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduce, drift]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (drift.value - 0.5) * 24 }, { translateY: (drift.value - 0.5) * -18 }] }));
  const blobs = BLOBS[variant];
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wrap, style]}>
      <Svg width={width + 48} height={height + 48}>
        <Defs>
          {blobs.map((b, i) => (
            <RadialGradient key={i} id={`bg-${variant}-${i}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={b.color} stopOpacity={b.o} />
              <Stop offset="1" stopColor={b.color} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        {blobs.map((b, i) => (
          <Circle key={i} cx={b.x * width + 24} cy={b.y * height + 24} r={b.r * width} fill={`url(#bg-${variant}-${i})`} />
        ))}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { left: -24, top: -24 },
});
