import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../tokens';

interface Props {
  count: number;
  /** Segments before this index are filled. */
  filled: number;
  /** Highlighted segment (current exercise). */
  current?: number;
  onPress?: (index: number) => void;
}

/** Segmented progress bar used by the survey and the session. */
export function Segments({ count, filled, current, onPress }: Props) {
  return (
    <View style={styles.row} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: count, now: filled }}>
      {Array.from({ length: count }, (_, i) => (
        <Pressable
          key={i}
          disabled={!onPress}
          onPress={() => onPress?.(i)}
          hitSlop={{ top: 12, bottom: 12 }}
          style={[
            styles.segment,
            {
              backgroundColor:
                i === current ? colors.texto : i < filled ? colors.principal : colors.destacado,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 6, borderRadius: 3 },
});
