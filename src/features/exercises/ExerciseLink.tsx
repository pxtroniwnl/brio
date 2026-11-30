import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { Text } from '@/ui/components/Text';
import { colors } from '@/ui/tokens';

import { ExerciseThumb } from './ExerciseThumb';

type Variant = 'tituloL' | 'tituloM' | 'cuerpoFuerte' | 'cuerpo' | 'etiqueta';

/** Preview + name; tapping opens "Cómo se hace" (every place an exercise appears). */
export function ExerciseLink({ id, size = 36, variant = 'cuerpoFuerte', color = colors.texto }: { id: string; size?: number; variant?: Variant; color?: string }) {
  const name = exerciseName(id);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${name}: ver cómo se hace`}
      onPress={() => router.push({ pathname: '/exercise/[id]', params: { id } })}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
      hitSlop={6}
    >
      <ExerciseThumb id={id} size={size} />
      <Text variant={variant} color={color} style={styles.name} numberOfLines={2}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  name: { flexShrink: 1 },
});
