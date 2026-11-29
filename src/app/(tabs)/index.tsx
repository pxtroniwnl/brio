import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { levelFor } from '@/domain/rewards';
import type { Session } from '@/domain/types';
import { formatTime, nextReminderAt, weekdayIndex, weekdayName } from '@/domain/week';
import { formatKg, formatVolume, sessionVolume } from '@/domain/workout';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { ThumbStrip } from '@/features/exercises/ThumbStrip';
import { type HomeData, useHomeData } from '@/features/home/useHomeData';
import { capitalize, shortDate } from '@/features/progress/format';
import { openRoutineEditor } from '@/features/routines/draft';
import { beginWorkout, continueWorkout } from '@/features/session/start';
import { useSession } from '@/features/session/store';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import type { BrioMood } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { EmptyState } from '@/ui/components/EmptyState';
import { formatInt } from '@/ui/components/LevelBar';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { AnimatedNumber } from '@/ui/motion/AnimatedNumber';
import { Appear } from '@/ui/motion/Appear';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { PressableScale } from '@/ui/motion/PressableScale';
import { ProgressRing } from '@/ui/motion/ProgressRing';
import { colors, radius, space } from '@/ui/tokens';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const dateLabel = (t: number) => {
  const d = new Date(t);
  return `${capitalize(weekdayName(t))}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
};
const minutes = (s: Session) => Math.max(1, Math.round(((s.endedAt ?? s.startedAt) - s.startedAt) / 60000));

/** PRD "Estados de Brio". */
function moodFor(d: HomeData): BrioMood {
  if (d.daysSinceLast !== null && d.daysSinceLast >= 8) return 'teExtrana';
  if (d.trainedDays.has(weekdayIndex(d.now))) return 'orgulloso';
  return d.today?.kind === 'routine' || d.profile?.reminder?.days.includes(weekdayIndex(d.now)) ? 'conGanas' : 'feliz';
}

function weekText(d: HomeData, goal: number): string {
  const done = d.trainedDays.size;
  if (done >= goal) return `¡Semana cumplida! Vas por la número ${d.streak + 1}.`;
  if (goal - done === 1 && !d.trainedDays.has(weekdayIndex(d.now))) return `Si vas hoy, cierras tu semana${d.streak ? ` número ${d.streak + 1} seguida` : ''}.`;
  return `Te faltan ${goal - done} ${goal - done === 1 ? 'entreno' : 'entrenos'} para cerrar la semana.`;
}

export default function Home() {
  const data = useHomeData();
  const startRepeat = useSession((s) => s.startRepeat);
  const startRoutine = useSession((s) => s.startRoutine);
  const startFree = useSession((s) => s.startFree);
  if (!data) return null;
  const { active, last, profile, now, today } = data;
  const goal = profile?.weeklyGoal ?? 3;
  const greeting = profile?.name ? `Hola, ${profile.name}` : 'Hola';
  const free = () => beginWorkout(startFree);

  // Nothing saved yet: only Brio and the two ways to start.
  if (!last && !active && data.routines.length === 0) {
    return (
      <Screen tab>
        <Appear>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {dateLabel(now)}
          </Text>
          <Text variant="tituloXL">{greeting}</Text>
        </Appear>
        <EmptyState title="¡Listo, ya nos conocemos!" text="Arma tu primera rutina o entrena libre y la vas armando sobre la marcha." mood="conGanas">
          <Button label="Crear mi primera rutina" icon="add" onPress={() => openRoutineEditor(null)} />
          <Button label="Entreno libre" icon="flash-outline" variant="outline" onPress={free} />
          <Pressable accessibilityRole="link" onPress={() => router.push('/routines/templates')} style={styles.link}>
            <Text variant="cuerpoFuerte" color={colors.principal}>
              o empieza con una plantilla
            </Text>
          </Pressable>
        </EmptyState>
      </Screen>
    );
  }

  const level = levelFor(data.llama);
  const heroName = active?.name ?? (today?.kind === 'routine' ? today.routine.name : today?.session.name) ?? 'Entreno libre';
  const heroIds = active
    ? active.exercises.map((e) => e.exerciseId)
    : today?.kind === 'routine'
      ? today.routine.exercises.map((e) => e.exerciseId)
      : (today?.session.exercises.map((e) => e.exerciseId) ?? []);
  const start = () => {
    if (active) continueWorkout();
    else if (today?.kind === 'routine') beginWorkout(() => startRoutine(today.routine));
    else if (today?.kind === 'repeat') beginWorkout(() => startRepeat(today.session));
    else free();
  };
  const next = nextReminderAt(profile?.reminder ?? null, now);
  const nextRoutine = next ? data.routines.find((r) => r.days.includes(weekdayIndex(next))) : undefined;
  const hasNumbers = data.lastRecord || data.weekVolumeKg > 0 || data.dailyStreak > 1;

  return (
    <Screen tab>
      <Appear index={0} style={styles.header}>
        <View style={styles.flex}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {dateLabel(now)}
          </Text>
          <Text variant="tituloXL">{greeting}</Text>
        </View>
        {data.llama > 0 ? (
          <PressableScale accessibilityRole="button" accessibilityLabel="Ver logros" onPress={() => router.push('/achievements')} style={styles.llama}>
            <Ionicons name="flame" size={18} color={colors.coral} />
            <View>
              <Text variant="cuerpoFuerte">{formatInt(data.llama)}</Text>
              <Text variant="pestana" color={colors.textoSecundario}>
                {level.name}
              </Text>
            </View>
          </PressableScale>
        ) : null}
      </Appear>

      {/* Today */}
      <Appear index={1}>
        <Card color={colors.destacado} style={styles.hero}>
          <View style={styles.heroTop}>
            <BrioAlive size={96} mood={moodFor(data)} />
            <View style={styles.flex}>
              <Text variant="etiqueta" color={colors.principal}>
                {active ? 'Entreno en curso' : today?.kind === 'repeat' ? 'Repetir tu último entreno' : 'Entrenamiento de hoy'}
              </Text>
              <Text variant="tituloL">{heroName}</Text>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {heroIds.length} {heroIds.length === 1 ? 'ejercicio' : 'ejercicios'}
                {!active && today?.kind === 'repeat' ? ` · ${minutes(today.session)} min la vez pasada` : ''}
              </Text>
            </View>
          </View>
          {heroIds.length ? <ThumbStrip ids={heroIds} size={40} max={6} /> : null}
          <View style={styles.heroActions}>
            <Button label={active ? 'Continuar' : 'Empezar'} icon="play" height={50} style={styles.flex} onPress={start} />
            {!active ? <Button label="Libre" icon="flash-outline" variant="outline" height={50} onPress={free} /> : null}
          </View>
        </Card>
      </Appear>

      {/* Week (only after training at least once) */}
      {last ? (
        <Appear index={2}>
          <Card bordered style={styles.week} accessibilityLabel="Ver racha y logros" onPress={() => router.push('/achievements')}>
            <ProgressRing progress={data.trainedDays.size / goal} size={92} stroke={9}>
              <AnimatedNumber value={data.trainedDays.size} variant="tituloL" />
              <Text variant="pestana" color={colors.textoSecundario}>
                de {goal}
              </Text>
            </ProgressRing>
            <View style={styles.flex}>
              <View style={styles.weekHead}>
                <Text variant="tituloM">Esta semana</Text>
                {data.streak > 0 ? (
                  <View style={styles.streak}>
                    <Ionicons name="flame" size={14} color={colors.sobrePrincipal} />
                    <Text variant="pestana" color={colors.sobrePrincipal}>
                      {data.streak} sem
                    </Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.days}>
                {LABELS.map((l, d) => {
                  const on = data.trainedDays.has(d);
                  const isToday = d === weekdayIndex(now);
                  return (
                    <View key={l} style={[styles.day, on && styles.dayOn, isToday && !on && styles.dayToday]}>
                      <Text variant="pestana" color={on ? colors.sobrePrincipal : isToday ? colors.principal : colors.textoSecundario}>
                        {l}
                      </Text>
                    </View>
                  );
                })}
              </View>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {weekText(data, goal)}
              </Text>
            </View>
          </Card>
        </Appear>
      ) : null}

      {/* Numbers: only the ones that exist */}
      {hasNumbers ? (
        <Appear index={3}>
          <View style={styles.sectionHead}>
            <Text variant="tituloM">Tus números</Text>
            <Pressable accessibilityRole="link" hitSlop={8} onPress={() => router.navigate('/progress')}>
              <Text variant="cuerpoFuerte" color={colors.principal}>
                Ver progreso
              </Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.numbers}>
            {data.lastRecord ? (
              <Card
                color={colors.coral}
                style={styles.number}
                accessibilityLabel="Ver cómo se hace el ejercicio del último récord"
                onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: data.lastRecord!.exerciseId } })}
              >
                <View style={styles.numberHead}>
                  <Text variant="etiqueta" color={colors.sobreAcento} style={styles.flex}>
                    Último récord
                  </Text>
                  <ExerciseThumb id={data.lastRecord.exerciseId} size={30} />
                </View>
                <AnimatedNumber value={data.lastRecord.weightKg} format={formatKg} color={colors.sobreAcento} />
                <Text variant="etiqueta" color={colors.sobreAcento} numberOfLines={2}>
                  {exerciseName(data.lastRecord.exerciseId)}
                  {data.lastRecord.deltaKg > 0 ? ` · +${formatKg(data.lastRecord.deltaKg)}` : ''}
                </Text>
              </Card>
            ) : null}
            {data.weekVolumeKg > 0 ? (
              <Card color={colors.principal} style={styles.number}>
                <Text variant="etiqueta" color={colors.sobrePrincipal}>
                  Volumen semanal
                </Text>
                <AnimatedNumber value={data.weekVolumeKg} format={formatVolume} color={colors.sobrePrincipal} />
                <Text variant="etiqueta" color={colors.sobrePrincipal}>
                  {data.prevWeekVolumeKg > 0
                    ? `${data.weekVolumeKg >= data.prevWeekVolumeKg ? '↑' : '↓'} ${Math.abs(Math.round((data.weekVolumeKg / data.prevWeekVolumeKg - 1) * 100))} % vs. la semana pasada`
                    : 'levantados esta semana'}
                </Text>
              </Card>
            ) : null}
            {data.dailyStreak > 1 ? (
              <Card color={colors.cielo} style={styles.number}>
                <Text variant="etiqueta" color={colors.sobreAcento}>
                  Racha diaria
                </Text>
                <AnimatedNumber value={data.dailyStreak} format={(v) => `${Math.round(v)} días`} color={colors.sobreAcento} />
                <Text variant="etiqueta" color={colors.sobreAcento}>
                  entrenando seguido
                </Text>
              </Card>
            ) : null}
          </ScrollView>
        </Appear>
      ) : null}

      {/* Last workout */}
      {last ? (
        <Appear index={4}>
          <Card bordered style={styles.row} accessibilityLabel="Ver último entreno" onPress={() => router.push({ pathname: '/session/summary', params: { id: String(last.id) } })}>
            <View style={styles.flex}>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                Último entreno · {capitalize(shortDate(last.startedAt))}
              </Text>
              <Text variant="cuerpoFuerte">
                {last.name} · {minutes(last)} min · {formatVolume(sessionVolume(last))}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textoSecundario} />
          </Card>
        </Appear>
      ) : null}

      {/* Next reminder (only when one is set) */}
      {next && profile?.reminder ? (
        <Appear index={5}>
          <Card bordered style={styles.row} accessibilityLabel="Cambiar recordatorio" onPress={() => router.push('/profile/reminder')}>
            <View style={styles.bell}>
              <Ionicons name="notifications" size={18} color={colors.sobreAcento} />
            </View>
            <View style={styles.flex}>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                Próximo entreno · Brio te avisa
              </Text>
              <Text variant="cuerpoFuerte">
                {capitalize(weekdayName(next))} {formatTime(profile.reminder.time)}
                {nextRoutine ? ` · ${nextRoutine.name}` : ''}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textoSecundario} />
          </Card>
        </Appear>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  llama: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.m,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  link: { alignSelf: 'center', paddingVertical: space.s },
  hero: { gap: space.l, padding: space.l },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  heroActions: { flexDirection: 'row', gap: space.s },
  week: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  weekHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: colors.principal, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: space.s },
  day: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.fondo, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: colors.principal },
  dayToday: { borderWidth: 1.5, borderColor: colors.principal },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.m },
  numbers: { gap: space.m, paddingRight: space.xl },
  number: { width: 168, minHeight: 132 },
  numberHead: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  bell: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.cielo, alignItems: 'center', justifyContent: 'center' },
});
