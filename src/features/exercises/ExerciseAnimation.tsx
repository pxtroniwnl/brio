import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { muscleForTarget } from '@/domain/strength';
import { getExercise, getExerciseMedia } from '@/persistence/repos/exerciseRepo';
import { LEVEL_COLORS, SingleFigure } from '@/ui/components/BodyMap';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

const FRAME_MS = 900;

/**
 * "Cómo se hace" animation: alternates the start and end photos of the movement.
 * Photos load from the network once and stay cached; the bundled thumbnail shows meanwhile.
 */
export function ExerciseAnimation({ id }: { id: string }) {
  const media = getExerciseMedia(id);
  const [frame, setFrame] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!media) return;
    void Image.prefetch(media.frames, 'disk');
    const t = setInterval(() => setFrame((f) => 1 - f), FRAME_MS);
    return () => clearInterval(t);
  }, [media?.frames[0]]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!media) {
    const muscle = muscleForTarget(getExercise(id)?.target ?? '');
    return (
      <View style={[styles.box, styles.center]}>
        {muscle ? <SingleFigure muscle={muscle} color={LEVEL_COLORS[2]} height={170} /> : null}
        <Text variant="etiqueta" color={colors.textoSecundario}>
          Aún no hay foto de este ejercicio
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.box}>
      <Image
        source={{ uri: media.frames[frame] }}
        placeholder={media.thumb}
        placeholderContentFit="cover"
        cachePolicy="disk"
        transition={250}
        contentFit="contain"
        style={styles.photo}
        onError={() => setFailed(true)}
        accessibilityLabel={frame === 0 ? 'Posición inicial' : 'Posición final'}
      />
      <View style={styles.caption}>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {failed
            ? 'Necesitas internet la primera vez para ver la animación'
            : media.approximate
              ? 'Foto de referencia: mismo movimiento con otro equipo'
              : frame === 0
                ? 'Inicio'
                : 'Final'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 240, borderRadius: radius.l, overflow: 'hidden', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.borde },
  center: { backgroundColor: colors.superficie, alignItems: 'center', justifyContent: 'center', gap: space.s },
  photo: { flex: 1 },
  caption: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: 6, alignItems: 'center', backgroundColor: 'rgba(18,18,18,0.75)' },
});
