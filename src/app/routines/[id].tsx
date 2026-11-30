import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Routine, Session } from '@/domain/types';
import { weekdayName } from '@/domain/week';
import { formatKg } from '@/domain/workout';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { openRoutineEditor } from '@/features/routines/draft';
import { useSession } from '@/features/session/store';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { getRoutine } from '@/persistence/repos/routineRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Header, IconButton } from '@/ui/components/Header';
import { ListRow } from '@/ui/components/ListRow';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Frame "5b · Detalle de rutina". */
export default function RoutineDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [last, setLast] = useState<Session | null>(null);
  const startRoutine = useSession((s) => s.startRoutine);
  useFocusEffect(
    useCallback(() => {
      setRoutine(getRoutine(Number(id)));
      setLast(
        getFinishedSessionsSince(0)
          .filter((s) => s.routineId === Number(id))
          .sort((a, b) => b.startedAt - a.startedAt)[0] ?? null,
      );
    }, [id]),
  );
  if (!routine) return null;
  const minutes = last ? Math.max(1, Math.round(((last.endedAt ?? last.startedAt) - last.startedAt) / 60000)) : null;

  return (
    <Screen
      footer={
        <Button
          label={`Empezar ${routine.name}`}
          disabled={routine.exercises.length === 0}
          onPress={() => {
            startRoutine(routine);
            router.push('/session/active');
          }}
        />
      }
    >
      <Header title={routine.name} right={<IconButton icon="pencil" label="Editar rutina" onPress={() => openRoutineEditor(routine)} />} />
      <Card bordered style={styles.stats}>
        <Stat label="Ejercicios" value={String(routine.exercises.length)} />
        <Stat label="Series" value={String(routine.exercises.reduce((n, e) => n + e.sets, 0))} center />
        {last && minutes ? <Stat label="Última vez" value={`${capitalize(weekdayName(last.startedAt))} · ${minutes} min`} right /> : null}
      </Card>
      <Text variant="tituloM">Ejercicios</Text>
      <View style={styles.list}>
        {routine.exercises.map((e, i) => (
          <ListRow
            key={`${e.exerciseId}-${i}`}
            title={exerciseName(e.exerciseId)}
            subtitle={`${e.sets} × ${e.reps} · ${formatKg(e.weightKg)}`}
            left={<ExerciseThumb id={e.exerciseId} size={48} />}
            onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: e.exerciseId } })}
          />
        ))}
      </View>
    </Screen>
  );
}

function Stat({ label, value, center, right }: { label: string; value: string; center?: boolean; right?: boolean }) {
  const align = { alignItems: right ? 'flex-end' : center ? 'center' : 'flex-start' } as const;
  return (
    <View style={[styles.flex, align]}>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {label}
      </Text>
      <Text variant="tituloM">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row' },
  flex: { flex: 1, gap: 2 },
  list: { gap: space.s },
});
