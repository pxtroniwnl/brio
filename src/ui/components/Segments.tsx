import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { colors } from '../tokens';

interface Props {
  count: number;
  /** Segments before this index are filled. */
  filled: number;
  onPress?: (index: number) => void;
}

function Segment({ on, index, onPress }: { on: boolean; index: number; onPress?: (i: number) => void }) {
  const fill = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    fill.value = withDelay(index * 40, withSpring(on ? 1 : 0, { damping: 18, stiffness: 120 }));
  }, [on, index, fill]);
  const style = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  return (
    <Pressable disabled={!onPress} onPress={() => onPress?.(index)} hitSlop={{ top: 12, bottom: 12 }} style={styles.segment}>
      <Animated.View style={[styles.fill, style]} />
    </Pressable>
  );
}

/** Segmented progress (survey steps, exercises in a workout) that fills with a spring. */
export function Segments({ count, filled, onPress }: Props) {
  return (
    <View style={styles.row} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: count, now: filled }}>
      {Array.from({ length: count }, (_, i) => (
        <Segment key={i} index={i} on={i < filled} onPress={onPress} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.destacado, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.principal },
});
