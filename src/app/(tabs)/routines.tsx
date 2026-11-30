import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Routine, Session } from '@/domain/types';
import { weekdayIndex, weekdayName } from '@/domain/week';
import { ExercisePhoto } from '@/features/exercises/ExercisePhoto';
import { ThumbStrip } from '@/features/exercises/ThumbStrip';
import { openRoutineEditor } from '@/features/routines/draft';
import { beginWorkout } from '@/features/session/start';
import { useSession } from '@/features/session/store';
import { listRoutines, reorderRoutines } from '@/persistence/repos/routineRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';
import { Badge } from '@/ui/components/Badge';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { EmptyState } from '@/ui/components/EmptyState';
import { GlowBackground } from '@/ui/components/GlowBackground';
import { tileColor } from '@/ui/components/ListRow';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { Appear } from '@/ui/motion/Appear';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { PressableScale } from '@/ui/motion/PressableScale';
import { ReorderList } from '@/ui/motion/ReorderList';
import { colors, radius, space } from '@/ui/tokens';

const DAY = 24 * 3600 * 1000;
const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

/** "hecha el viernes", "hace 9 días" or nothing when it was never trained. */
function lastDone(r: Routine, sessions: Session[], now: number): string | null {
  const last = sessions.filter((s) => s.routineId === r.id).sort((a, b) => b.startedAt - a.startedAt)[0];
  if (!last) return null;
  const days = Math.floor((now - last.startedAt) / DAY);
  if (days === 0) return 'hecha hoy';
  if (days < 7) return `hecha el ${weekdayName(last.startedAt)}`;
  return days < 14 ? `hace ${days} días` : `hace ${Math.floor(days / 7)} semanas`;
}

/** Rutinas tab: every saved routine, ready to start in one tap. */
export default function RoutinesTab() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [now, setNow] = useState(0);
  const [ordering, setOrdering] = useState(false);
  const startRoutine = useSession((s) => s.startRoutine);
  const startFree = useSession((s) => s.startFree);
  useFocusEffect(
    useCallback(() => {
      setRoutines(listRoutines());
      setSessions(getFinishedSessionsSince(0));
      setNow(Date.now());
    }, []),
  );
  const today = weekdayIndex(now);
  const planned = routines.filter((r) => r.days.includes(today));
  const plannedDays = new Set(routines.flatMap((r) => r.days)).size;

  const card = (r: Routine, i: number) => {
    const done = lastDone(r, sessions, now);
    const isToday = r.days.includes(today);
    return (
      <ExercisePhoto id={ordering ? null : (r.exercises[0]?.exerciseId ?? null)} fade={colors.superficie} style={[styles.card, !ordering && styles.cardPhoto, isToday && styles.cardToday]}>
        <View style={styles.cardHead}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Abrir ${r.name}`}
            disabled={ordering}
            scaleTo={0.98}
            onPress={() =>
              router.push({
                pathname: '/routines/[id]',
                params: { id: String(r.id) },
              })
            }
            style={styles.open}
          >
            <View style={[styles.tile, { backgroundColor: tileColor(i) }]}>
              <Text variant="cuerpoFuerte" color={colors.sobreAcento}>
                {initials(r.name)}
              </Text>
            </View>
            <View style={styles.flex}>
              <View style={styles.nameRow}>
                <Text variant="tituloM">{r.name}</Text>
                {isToday ? <Badge label="Hoy" /> : null}
              </View>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {r.exercises.length} {r.exercises.length === 1 ? 'ejercicio' : 'ejercicios'}
                {done ? ` · ${done}` : ''}
              </Text>
            </View>
          </PressableScale>
          {!ordering && r.exercises.length ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Empezar ${r.name}`}
              onPress={() => beginWorkout(() => startRoutine(r))}
              style={styles.play}
            >
              <Ionicons name="play" size={20} color={colors.sobrePrincipal} />
            </PressableScale>
          ) : null}
        </View>
        {!ordering ? (
          <View style={styles.cardFoot}>
            {r.exercises.length ? (
              <ThumbStrip ids={r.exercises.map((e) => e.exerciseId)} size={32} />
            ) : (
              <Text variant="etiqueta" color={colors.textoSecundario}>
                Sin ejercicios aún
              </Text>
            )}
            {r.days.length ? (
              <View style={styles.days}>
                {r.days.map((d) => (
                  <View key={d} style={[styles.dayChip, d === today && styles.dayChipToday]}>
                    <Text variant="pestana" color={d === today ? colors.sobrePrincipal : colors.texto}>
                      {WEEKDAYS[d]}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </ExercisePhoto>
    );
  };

  if (routines.length === 0) {
    return (
      <Screen tab background="routines">
        <Appear>
          <Text variant="tituloXL">Rutinas</Text>
        </Appear>
        <EmptyState
          title="Aún no tienes rutinas"
          text="Crea todas las que quieras, siempre gratis. O entrena libre y guárdalo después."
          mood="feliz"
        >
          <Button label="Crear rutina" icon="add" onPress={() => openRoutineEditor(null)} />
          <Button label="Entreno libre" icon="flash-outline" variant="outline" onPress={() => beginWorkout(startFree)} />
          <Pressable accessibilityRole="link" onPress={() => router.push('/routines/templates')} style={styles.link}>
            <Text variant="cuerpoFuerte" color={colors.principal}>
              Ver plantillas para empezar
            </Text>
          </Pressable>
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen tab background="routines">
      <Appear index={0} style={styles.header}>
        <View style={styles.brio}>
          <GlowBackground size={140} />
          <BrioAlive size={58} mood={planned.length ? 'conGanas' : 'feliz'} />
        </View>
        <View style={styles.flex}>
          <Text variant="tituloXL">Rutinas</Text>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {routines.length} {routines.length === 1 ? 'rutina' : 'rutinas'} · {plannedDays} {plannedDays === 1 ? 'día planeado' : 'días planeados'} por semana
          </Text>
        </View>
        <PressableScale accessibilityRole="button" onPress={() => openRoutineEditor(null)} style={styles.create}>
          <Ionicons name="add" size={20} color={colors.sobrePrincipal} />
          <Text variant="cuerpoFuerte" color={colors.sobrePrincipal}>
            Crear
          </Text>
        </PressableScale>
      </Appear>

      <Appear index={1}>
        <Card color={colors.cielo} style={styles.free} onPress={() => beginWorkout(startFree)} accessibilityLabel="Empezar entreno libre">
          <View style={styles.freeIcon}>
            <Ionicons name="flash" size={20} color={colors.cielo} />
          </View>
          <View style={styles.flex}>
            <Text variant="cuerpoFuerte" color={colors.sobreAcento}>
              Entreno libre
            </Text>
            <Text variant="etiqueta" color={colors.sobreAcento}>
              Agrega ejercicios sobre la marcha
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.sobreAcento} />
        </Card>
      </Appear>

      <Appear index={2} style={styles.section}>
        <Text variant="tituloM">Mis rutinas</Text>
        {routines.length > 1 ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setOrdering((o) => !o)}>
            <Text variant="cuerpoFuerte" color={colors.principal}>
              {ordering ? 'Listo' : 'Ordenar'}
            </Text>
          </Pressable>
        ) : null}
      </Appear>

      {ordering ? (
        <ReorderList
          items={routines}
          keyOf={(r) => String(r.id)}
          rowHeight={84}
          renderItem={(r, i) => card(r, i)}
          onReorder={(next) => {
            setRoutines(next);
            reorderRoutines(next.map((r) => r.id));
          }}
        />
      ) : (
        routines.map((r, i) => (
          <Appear key={r.id} index={i + 3}>
            {card(r, i)}
          </Appear>
        ))
      )}

      <Appear index={routines.length + 3}>
        <Pressable accessibilityRole="link" onPress={() => router.push('/routines/templates')} style={styles.link}>
          <Text variant="cuerpoFuerte" color={colors.textoSecundario}>
            Ver plantillas
          </Text>
        </Pressable>
      </Appear>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  create: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.principal,
    borderRadius: radius.pill,
    paddingHorizontal: space.l,
    height: 44,
  },
  free: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  freeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sobreAcento,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  card: { gap: space.m, borderRadius: radius.l, borderWidth: 1, borderColor: colors.borde, padding: space.l },
  cardPhoto: { paddingTop: 96 },
  brio: { width: 70, height: 84, alignItems: 'center', justifyContent: 'center' },
  cardToday: { borderColor: colors.principal, borderWidth: 1.5 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.m },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  tile: {
    width: 46,
    height: 46,
    borderRadius: radius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  play: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.principal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s,
  },
  days: { flexDirection: 'row', gap: 4 },
  dayChip: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.destacado,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipToday: { backgroundColor: colors.principal },
  link: { alignSelf: 'center', paddingVertical: space.m },
});
