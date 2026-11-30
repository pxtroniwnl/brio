import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { colors } from '../tokens';

/** Horizontal bar that fills with a spring (level, medals progress). */
export function AnimatedBar({ progress, color = colors.principal, height = 10, delay = 200 }: { progress: number; color?: string; height?: number; delay?: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withSpring(Math.max(0, Math.min(1, progress)), { damping: 20, stiffness: 80 }));
  }, [progress, delay, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.fondo, overflow: 'hidden' },
});
