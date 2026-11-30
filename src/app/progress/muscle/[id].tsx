import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { EXERCISE_MUSCLES, LEVEL_NAME, MUSCLES, type Muscle } from '@/domain/strength';
import { formatKg } from '@/domain/workout';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { useStrength } from '@/features/progress/useStrength';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { Badge } from '@/ui/components/Badge';
import { LEVEL_COLORS, SingleFigure } from '@/ui/components/BodyMap';
import { BrioTip } from '@/ui/components/BrioTip';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { ListRow } from '@/ui/components/ListRow';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

/** Frame "4d · Detalle de músculo". */
export default function MuscleDetail() {
  const { id } = useLocalSearchParams<{ id: Muscle }>();
  const { muscles, exercises } = useStrength();
  const m = muscles.find((x) => x.muscle === id)!;
  const color = LEVEL_COLORS[m.level];
  const works = Object.entries(EXERCISE_MUSCLES).filter(([, map]) => map.primary.includes(id) || map.secondary.includes(id));
  const ratio = m.best ? m.best.ratio.toFixed(1).replace('.', ',') : null;
  const weakest = [...muscles].filter((x) => x.muscle !== id).sort((a, b) => a.points - b.points)[0];

  return (
    <Screen>
      <Header title={MUSCLES[id]} />
      <Card bordered style={styles.hero}>
        <SingleFigure muscle={id} color={m.level ? color : LEVEL_COLORS[0]} height={220} />
        <View style={styles.flex}>
          <Badge label={LEVEL_NAME[m.level]} color={m.level ? color : colors.destacado} textColor={m.level ? colors.sobreAcento : colors.texto} />
          {m.best ? (
            <>
              <Text variant="cifra">{ratio}×</Text>
              <Text color={colors.textoSecundario}>
                tu peso en {exerciseName(m.best.exerciseId).toLowerCase()} (1RM estimado {formatKg(Math.round(m.best.e1rm))})
              </Text>
            </>
          ) : (
            <Text color={colors.textoSecundario}>Aún no entrenas este músculo con un ejercicio que tenga estándar.</Text>
          )}
          <View style={styles.scale}>
            {LEVEL_COLORS.slice(1).map((c) => (
              <View key={c} style={[styles.bar, { backgroundColor: c }]} />
            ))}
          </View>
        </View>
      </Card>
      <Text variant="tituloM">Ejercicios que lo trabajan</Text>
      {works.map(([exerciseId, map]) => (
        <ListRow
          key={exerciseId}
          title={exerciseName(exerciseId)}
          subtitle={map.primary.includes(id) ? 'Principal' : 'Secundario'}
          left={<ExerciseThumb id={exerciseId} size={44} />}
          onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exerciseId } })}
          value={(() => {
            const e = exercises.find((x) => x.exerciseId === exerciseId);
            return e ? formatKg(Math.round(e.e1rm)) : undefined;
          })()}
          valueColor={colors.principal}
        />
      ))}
      {m.level > 0 && weakest ? (
        <BrioTip
          text={
            m.level >= 3
              ? `Tus ${MUSCLES[id].toLowerCase()} van volando. Equilibra con ${MUSCLES[weakest.muscle].toLowerCase()}: van en ${LEVEL_NAME[weakest.level].toLowerCase()}.`
              : `Tus ${MUSCLES[id].toLowerCase()} van en ${LEVEL_NAME[m.level].toLowerCase()}. Súmales un ejercicio principal de esta lista.`
          }
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.l, paddingVertical: space.xl },
  flex: { flex: 1, gap: space.s },
  scale: { flexDirection: 'row', gap: 4, marginTop: space.s },
  bar: { flex: 1, height: 5, borderRadius: 3 },
});
