import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { findRecords } from '@/domain/rewards';
import { displayToKg, formatKg, kgToDisplay, lastTimeLabel } from '@/domain/workout';
import { rescheduleReminders } from '@/features/profile/reminders';
import { ExerciseLink } from '@/features/exercises/ExerciseLink';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { settleSession } from '@/features/rewards/finish';
import { SetTable } from '@/features/session/SetTable';
import { vibrateRestEnd } from '@/features/session/restAlarm';
import { useSession } from '@/features/session/store';
import { getExercise } from '@/persistence/repos/exerciseRepo';
import { getLastEntryOf } from '@/persistence/repos/sessionRepo';
import { Badge } from '@/ui/components/Badge';
import { EmptyState } from '@/ui/components/EmptyState';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { IconButton } from '@/ui/components/Header';
import { NumberPicker } from '@/ui/components/NumberPicker';
import { Screen } from '@/ui/components/Screen';
import { Segments } from '@/ui/components/Segments';
import { Text } from '@/ui/components/Text';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { ProgressRing } from '@/ui/motion/ProgressRing';
import { colors, radius, space } from '@/ui/tokens';
import { formatClock, useNow } from '@/ui/useNow';

type Editing = { kind: 'weight' | 'reps'; setIndex: number } | { kind: 'rest' } | null;

/** Frame "3 · Sesión en curso". */
export default function ActiveSession() {
  const s = useSession();
  const now = useNow();
  const [editing, setEditing] = useState<Editing>(null);
  const session = s.session;
  const exercise = session?.exercises[s.current];
  const info = exercise ? getExercise(exercise.exerciseId) : undefined;
  const lastTime = useMemo(
    () => (exercise ? lastTimeLabel(getLastEntryOf(exercise.exerciseId) ?? undefined) : null),
    [exercise?.exerciseId], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const { history, current } = s;
  const recordSets = useMemo(
    () =>
      session
        ? findRecords(history, session)
            .filter((h) => h.exerciseIndex === current)
            .map((h) => h.setIndex)
        : [],
    [session, history, current],
  );

  // Vibrate once when the rest reaches zero while the screen is open.
  const restLeft = s.rest ? (s.rest.endsAt - now) / 1000 : null;
  const vibrated = useRef<number | null>(null);
  useEffect(() => {
    if (s.rest && restLeft !== null && restLeft <= 0 && vibrated.current !== s.rest.endsAt) {
      vibrated.current = s.rest.endsAt;
      void vibrateRestEnd();
      s.skipRest();
    }
  }, [restLeft, s]);

  if (!session) return null;

  const done = exercise?.sets.filter((x) => x.doneAt !== null).length ?? 0;
  const next = session.exercises[s.current + 1];
  const nextInfo = next ? getExercise(next.exerciseId) : undefined;
  // "Cambiar peso" targets the next pending set, or the last one when all are done.
  const pendingIndex = exercise ? exercise.sets.findIndex((x) => x.doneAt === null) : -1;
  const firstPending = pendingIndex >= 0 ? pendingIndex : Math.max(0, (exercise?.sets.length ?? 1) - 1);
  const elapsed = ((s.pausedAt ?? now) - session.startedAt - s.pausedMs) / 1000;

  const finish = () => {
    const doneSets = session.exercises.flatMap((e) => e.sets).filter((x) => x.doneAt !== null).length;
    if (doneSets === 0) {
      Alert.alert('¿Terminar sin series?', 'No marcaste ninguna serie.', [
        { text: 'Seguir entrenando', style: 'cancel' },
        {
          text: 'Descartar entreno',
          style: 'destructive',
          onPress: () => {
            s.discard();
            router.dismissTo('/');
          },
        },
      ]);
      return;
    }
    const id = s.finish()!;
    const r = settleSession(id);
    void rescheduleReminders();
    router.replace({
      pathname: '/session/summary',
      params: { id: String(id), llama: String(r.llama), level: String(r.levelUp ?? ''), week: String(r.weekStreak ?? '') },
    });
  };

  const picker = (() => {
    if (!editing || !exercise) return null;
    if (editing.kind === 'rest') {
      return {
        title: 'Descanso de este ejercicio',
        value: exercise.restSec,
        step: 15,
        min: 15,
        quick: [-30, 30, 60],
        format: formatClock,
        submit: (v: number) => s.setRestSec(v),
      };
    }
    const set = exercise.sets[editing.setIndex];
    return editing.kind === 'weight'
      ? {
          title: `Peso · serie ${editing.setIndex + 1}`,
          value: kgToDisplay(set.weightKg),
          step: 2.5,
          min: 0,
          quick: [-5, -2.5, 2.5, 5],
          format: (v: number) => formatKg(displayToKg(v)),
          submit: (v: number) => s.updateSet(editing.setIndex, { weightKg: displayToKg(v) }),
        }
      : {
          title: `Reps · serie ${editing.setIndex + 1}`,
          value: set.reps,
          step: 1,
          min: 1,
          quick: [-2, -1, 1, 2],
          format: String,
          submit: (v: number) => s.updateSet(editing.setIndex, { reps: v }),
        };
  })();

  return (
    <Screen footer={<Button label="Terminar entrenamiento" onPress={finish} />}>
      <View style={styles.header}>
        <IconButton
          icon="chevron-back"
          label="Volver al inicio; el entreno sigue guardado"
          onPress={() => {
            // Leaving a workout that never got an exercise discards it instead of leaving it "in progress".
            if (session.exercises.length === 0) s.discard();
            router.back();
          }}
        />
        <View style={styles.title}>
          <Text variant="tituloM">{session.name}</Text>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {formatClock(elapsed)}
            {session.exercises.length ? ` · Ejercicio ${s.current + 1} de ${session.exercises.length}` : ''}
          </Text>
        </View>
        <IconButton icon={s.pausedAt ? 'play' : 'pause'} label={s.pausedAt ? 'Reanudar' : 'Pausar'} onPress={s.togglePause} />
      </View>

      {session.exercises.length > 0 ? <Segments count={session.exercises.length} filled={s.current + 1} onPress={s.goTo} /> : null}

      {exercise && info ? (
        <Card bordered>
          <View style={styles.exerciseHead}>
            <View style={styles.flex}>
              <ExerciseLink id={exercise.exerciseId} size={44} variant="tituloL" />
              {lastTime ? (
                <Text variant="etiqueta" color={colors.textoSecundario}>
                  La vez pasada: {lastTime}
                </Text>
              ) : null}
            </View>
            <Badge label={`${done} de ${exercise.sets.length}`} />
          </View>
          <SetTable
            sets={exercise.sets}
            records={recordSets}
            onToggle={s.toggleSet}
            onEditWeight={(i) => setEditing({ kind: 'weight', setIndex: i })}
            onEditReps={(i) => setEditing({ kind: 'reps', setIndex: i })}
          />
          <View style={styles.actions}>
            <Button label="+ Serie igual" variant="accent" height={48} onPress={s.addSameSet} style={styles.flex} />
            <Button
              label="Cambiar peso"
              variant="outline"
              height={48}
              onPress={() => setEditing({ kind: 'weight', setIndex: firstPending })}
              style={styles.flex}
            />
          </View>
        </Card>
      ) : (
        <EmptyState
          title="Agrega tu primer ejercicio"
          text="Busca por nombre, músculo o equipo. Puedes agregar los que quieras."
          mood="conGanas"
          size={110}
        >
          <Button
            label="Agregar ejercicio"
            icon="add"
            onPress={() => router.push({ pathname: '/exercise/pick', params: { for: 'session' } })}
          />
        </EmptyState>
      )}

      {s.reaction ? (
        <Animated.View key={s.reaction} entering={ZoomIn.springify().damping(14)} style={styles.reaction}>
          <BrioAlive size={60} mood="orgulloso" cheer={s.reaction} />
          <View style={styles.bubble}>
            <Text variant="cuerpoFuerte" color={colors.sobreAcento}>
              {s.reaction}
            </Text>
          </View>
        </Animated.View>
      ) : null}

      <View style={styles.bottomRow}>
        {exercise ? (
          <Card
            color={s.rest ? colors.coral : colors.superficie}
            bordered={!s.rest}
            style={[styles.flex, styles.rest]}
            onPress={s.rest ? s.skipRest : () => setEditing({ kind: 'rest' })}
            accessibilityLabel={s.rest ? 'Saltar descanso' : 'Cambiar tiempo de descanso'}
          >
            <ProgressRing
              progress={s.rest && restLeft !== null ? restLeft / s.rest.totalSec : 1}
              size={104}
              stroke={8}
              color={s.rest ? colors.sobreAcento : colors.principal}
              track={s.rest ? 'rgba(0,0,0,0.15)' : colors.destacado}
            >
              <Text variant="tituloL" color={s.rest ? colors.sobreAcento : colors.texto}>
                {formatClock(restLeft ?? exercise.restSec)}
              </Text>
              <Text variant="pestana" color={s.rest ? colors.sobreAcento : colors.textoSecundario}>
                descanso
              </Text>
            </ProgressRing>
            <Text variant="etiqueta" color={s.rest ? colors.sobreAcento : colors.textoSecundario}>
              {s.rest ? 'Toca para saltar' : 'Toca para cambiar'}
            </Text>
          </Card>
        ) : null}
        <Card
          bordered
          style={styles.flex}
          onPress={next ? () => s.goTo(s.current + 1) : () => router.push({ pathname: '/exercise/pick', params: { for: 'session' } })}
          accessibilityLabel={next ? 'Ir al siguiente ejercicio' : 'Agregar ejercicio'}
        >
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {next ? 'Sigue' : 'Agregar'}
          </Text>
          {next && nextInfo ? (
            <View style={styles.nextRow}>
              <ExerciseThumb id={next.exerciseId} size={40} />
              <Text variant="tituloM" style={styles.flex} numberOfLines={2}>
                {nextInfo.name}
              </Text>
            </View>
          ) : (
            <View style={styles.nextRow}>
              <Ionicons name="add-circle" size={36} color={colors.principal} />
              <Text variant="tituloM">Ejercicio</Text>
            </View>
          )}
          {next ? (
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {next.sets.length} × {next.sets[0]?.reps ?? 0} · {formatKg(next.sets[0]?.weightKg ?? 0)}
            </Text>
          ) : null}
        </Card>
      </View>

      {picker ? (
        <NumberPicker
          key={JSON.stringify(editing)}
          visible
          title={picker.title}
          value={picker.value}
          step={picker.step}
          min={picker.min}
          quick={picker.quick}
          format={picker.format}
          onClose={() => setEditing(null)}
          onSubmit={(v) => {
            picker.submit(v);
            setEditing(null);
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { alignItems: 'center' },
  exerciseHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.s },
  actions: { flexDirection: 'row', gap: space.s, marginTop: space.s },
  bottomRow: { flexDirection: 'row', gap: space.m },
  flex: { flex: 1 },
  rest: { alignItems: 'center' },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  reaction: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  bubble: { flex: 1, backgroundColor: colors.cielo, borderRadius: radius.m, borderBottomLeftRadius: 4, padding: space.m },
});
