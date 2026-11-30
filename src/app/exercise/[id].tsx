import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ExerciseAnimation } from '@/features/exercises/ExerciseAnimation';
import { useRoutineDraft } from '@/features/routines/draft';
import { getExercise } from '@/persistence/repos/exerciseRepo';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Frame "5e · Cómo se hace". Steps are text-only until the Gym visual media is licensed. */
export default function ExerciseHowTo() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const e = getExercise(id);
  if (!e) return null;
  const muscles = [e.target, ...e.secondary.filter((m) => m !== e.target)];
  return (
    <Screen
      footer={
        from !== 'routine' ? undefined : (
        <Button
          label="Agregar a la rutina"
          onPress={() => {
            useRoutineDraft.getState().add([e.id]);
            router.dismissTo('/routines/edit');
          }}
        />
        )
      }
    >
      <Header title={e.name} />
      <ExerciseAnimation id={e.id} />
      <Text variant="tituloM">Músculos</Text>
      <View style={styles.chips}>
        {muscles.map((m, i) => (
          <View key={m} style={i === 0 ? styles.primary : undefined}>
            {i === 0 ? (
              <Text variant="etiqueta" color={colors.sobreAcento}>
                {capitalize(m)} · principal
              </Text>
            ) : (
              <Chip label={capitalize(m)} selected={false} onPress={() => {}} />
            )}
          </View>
        ))}
      </View>
      <Card bordered style={styles.steps}>
        <Text variant="tituloM">Paso a paso</Text>
        {e.steps.map((step, i) => (
          <View key={i} style={styles.step}>
            <View style={styles.num}>
              <Text variant="etiqueta" color={colors.sobreAcento}>
                {i + 1}
              </Text>
            </View>
            <Text style={styles.flex}>{step}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  primary: { backgroundColor: colors.coral, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  steps: { gap: space.m, padding: space.l },
  step: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  num: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.cielo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
});
