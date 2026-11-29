import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { colors, space } from '../tokens';

interface Props<T> {
  items: T[];
  keyOf: (item: T, index: number) => string;
  /** Renders a row; the drag handle is added on the left. */
  renderItem: (item: T, index: number) => ReactNode;
  onReorder: (items: T[]) => void;
  /** Fixed row height (points), used to compute the drop position. */
  rowHeight: number;
}

const tap = () => {
  if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
};

/**
 * List reordered by dragging the handle (Gesture Handler + Reanimated). The gesture is owned
 * by the handle, so it keeps working inside a ScrollView on iOS; other rows slide out of the way.
 */
export function ReorderList<T>({ items, keyOf, renderItem, onReorder, rowHeight }: Props<T>) {
  const active = useSharedValue(-1);
  const dy = useSharedValue(0);
  const step = rowHeight + space.s;

  const move = (from: number, to: number) => {
    if (from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onReorder(next);
  };

  return (
    <View style={styles.list}>
      {items.map((item, i) => (
        <Row key={keyOf(item, i)} index={i} count={items.length} step={step} active={active} dy={dy} onDrop={move} height={rowHeight}>
          {renderItem(item, i)}
        </Row>
      ))}
    </View>
  );
}

interface RowProps {
  index: number;
  count: number;
  step: number;
  height: number;
  active: SharedValue<number>;
  dy: SharedValue<number>;
  onDrop: (from: number, to: number) => void;
  children: ReactNode;
}

function Row({ index, count, step, height, active, dy, onDrop, children }: RowProps) {
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      active.value = index;
      dy.value = 0;
      scheduleOnRN(tap);
    },
    onUpdate: (e) => {
      dy.value = e.translationY;
    },
    onDeactivate: () => {
      const to = Math.max(0, Math.min(count - 1, index + Math.round(dy.value / step)));
      active.value = -1;
      dy.value = 0;
      scheduleOnRN(onDrop, index, to);
    },
  });

  const style = useAnimatedStyle(() => {
    const a = active.value;
    if (a === index) return { transform: [{ translateY: dy.value }, { scale: withSpring(1.03) }], zIndex: 10, opacity: 0.95 };
    let shift = 0;
    if (a >= 0) {
      const to = Math.max(0, Math.min(count - 1, a + Math.round(dy.value / step)));
      if (a < index && index <= to) shift = -step;
      if (to <= index && index < a) shift = step;
    }
    return { transform: [{ translateY: withSpring(shift, { damping: 20, stiffness: 220 }) }, { scale: withSpring(1) }], zIndex: 0, opacity: 1 };
  });

  return (
    <Animated.View style={[styles.row, { minHeight: height }, style]} entering={FadeIn} exiting={FadeOut} layout={LinearTransition.springify().damping(18)}>
      <GestureDetector gesture={pan}>
        <View style={styles.handle} accessibilityLabel="Arrastrar para ordenar" accessibilityRole="adjustable">
          <MaterialCommunityIcons name="drag-vertical" size={24} color={colors.textoSecundario} />
        </View>
      </GestureDetector>
      <View style={styles.content}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.s },
  row: { flexDirection: 'row', alignItems: 'center' },
  handle: { paddingHorizontal: 6, paddingVertical: 14, marginRight: 2 },
  content: { flex: 1 },
});
