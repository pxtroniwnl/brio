import { type ReactNode, useState } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';

import { space } from '../tokens';

interface Props<T> {
  items: T[];
  keyOf: (item: T) => string;
  /** Renders a row; spread `handle` on the drag handle view. */
  renderItem: (item: T, index: number, handle: object) => ReactNode;
  onReorder: (items: T[]) => void;
  rowHeight: number;
}

/**
 * Vertical list reordered by dragging a handle ("arrastra para ordenar").
 * shortcut: fixed row height and PanResponder; switch to react-native-draggable-flatlist if rows vary in height.
 */
export function DraggableList<T>({ items, keyOf, renderItem, onReorder, rowHeight }: Props<T>) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [dy] = useState(() => new Animated.Value(0));
  const step = rowHeight + space.s;

  const responder = (index: number) =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        dy.setValue(0);
        setDragging(index);
      },
      onPanResponderMove: Animated.event([null, { dy }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        const to = Math.max(0, Math.min(items.length - 1, index + Math.round(g.dy / step)));
        setDragging(null);
        dy.setValue(0);
        if (to !== index) {
          const next = [...items];
          const [moved] = next.splice(index, 1);
          next.splice(to, 0, moved);
          onReorder(next);
        }
      },
      onPanResponderTerminate: () => setDragging(null),
    });

  return (
    <View style={styles.list}>
      {items.map((item, i) => (
        <Animated.View
          key={keyOf(item)}
          style={dragging === i ? { transform: [{ translateY: dy }], zIndex: 2, opacity: 0.9 } : undefined}
        >
          {renderItem(item, i, responder(i).panHandlers)}
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.s },
});
