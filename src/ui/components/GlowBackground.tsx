import { useEffect } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { colors } from '../tokens';

/** Soft radial glow that slowly breathes behind a header or Brio (decorative). */
export function GlowBackground({ size = 360, color = colors.principal, opacity = 0.18, style }: { size?: number; color?: string; opacity?: number; style?: ViewStyle }) {
  const reduce = useReducedMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (!reduce) pulse.value = withRepeat(withTiming(1.12, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduce, pulse]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }], opacity: 0.75 + (pulse.value - 1) * 2 }));
  const id = `glow-${color.replace('#', '')}`;
  return (
    <Animated.View pointerEvents="none" style={[styles.wrap, { width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }, style, animated]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: '50%', top: '50%' },
});
