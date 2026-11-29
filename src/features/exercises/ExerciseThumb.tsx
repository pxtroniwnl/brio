import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { muscleForTarget } from '@/domain/strength';
import { getExercise, getExerciseMedia } from '@/persistence/repos/exerciseRepo';
import { LEVEL_COLORS, SingleFigure } from '@/ui/components/BodyMap';
import { colors } from '@/ui/tokens';

/**
 * Small preview of an exercise: its bundled photo, or a figure with the main muscle
 * highlighted (PRD: static muscle illustration) when there is no photo.
 */
export function ExerciseThumb({ id, size = 44 }: { id: string; size?: number }) {
  const media = getExerciseMedia(id);
  const box = [styles.box, { width: size, height: size, borderRadius: size * 0.25 }];
  if (media)
    return <Image source={media.thumb} style={box} contentFit="cover" accessibilityLabel="Vista previa del ejercicio" />;
  const muscle = muscleForTarget(getExercise(id)?.target ?? '');
  return (
    <View style={[box, styles.figure]} accessibilityLabel="Músculo que trabaja">
      {muscle ? <SingleFigure muscle={muscle} color={LEVEL_COLORS[2]} height={size * 0.92} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.destacado, overflow: 'hidden' },
  figure: { alignItems: 'center', justifyContent: 'center' },
});
