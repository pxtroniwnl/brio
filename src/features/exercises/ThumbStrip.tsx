import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Text } from '@/ui/components/Text';
import { colors } from '@/ui/tokens';

import { ExerciseThumb } from './ExerciseThumb';

/** Overlapping previews of a routine's exercises ("+3" for the rest). */
export function ThumbStrip({ ids, size = 34, max = 5 }: { ids: string[]; size?: number; max?: number }) {
  const shown = ids.slice(0, max);
  const rest = ids.length - shown.length;
  return (
    <View style={styles.row} accessibilityLabel={`${ids.length} ejercicios`}>
      {shown.map((id, i) => (
        <Animated.View key={`${id}-${i}`} entering={ZoomIn.delay(i * 60).springify()} style={[styles.item, { marginLeft: i ? -size * 0.3 : 0, zIndex: max - i }]}>
          <ExerciseThumb id={id} size={size} />
        </Animated.View>
      ))}
      {rest > 0 ? (
        <View style={[styles.more, { width: size, height: size, borderRadius: size * 0.25, marginLeft: -size * 0.3 }]}>
          <Text variant="etiqueta">+{rest}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  item: { borderRadius: 10, borderWidth: 2, borderColor: colors.superficie },
  more: { backgroundColor: colors.destacado, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.superficie },
});
