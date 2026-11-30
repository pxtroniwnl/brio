import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { levelFor } from '@/domain/rewards';
import type { Routine, Session } from '@/domain/types';
import { formatTime, nextReminderAt, weekdayIndex, weekdayName } from '@/domain/week';
import { formatKg, formatVolume, sessionVolume } from '@/domain/workout';
import { BodyCard } from '@/features/body/BodyCard';
import { ExerciseAnimation } from '@/features/exercises/ExerciseAnimation';
import { ExercisePhoto } from '@/features/exercises/ExercisePhoto';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { ThumbStrip } from '@/features/exercises/ThumbStrip';
import { greetingFor } from '@/features/home/today';
import { type HomeData, useHomeData } from '@/features/home/useHomeData';
import { capitalize, shortDate } from '@/features/progress/format';
import { openRoutineEditor } from '@/features/routines/draft';
import { beginWorkout, continueWorkout } from '@/features/session/start';
import { useSession } from '@/features/session/store';
import { exerciseName, getExercise } from '@/persistence/repos/exerciseRepo';
import type { BrioMood } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { GlowBackground } from '@/ui/components/GlowBackground';
import { formatInt, LevelBar } from '@/ui/components/LevelBar';
import { Screen } from '@/ui/components/Screen';
import { SectionHeader } from '@/ui/components/SectionHeader';
import { SpeechBubble } from '@/ui/components/SpeechBubble';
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
const totalSets = (r: Routine) => r.exercises.reduce((n, e) => n + e.sets, 0);

/** PRD "Estados de Brio". */
function moodFor(d: HomeData): BrioMood {
  if (d.daysSinceLast !== null && d.daysSinceLast >= 8) return 'teExtrana';
  if (d.trainedDays.has(weekdayIndex(d.now))) return 'orgulloso';
  return d.plannedToday ? 'conGanas' : 'feliz';
}

export default function Home() {
  const data = useHomeData();
  const startRepeat = useSession((s) => s.startRepeat);
  const startRoutine = useSession((s) => s.startRoutine);
  const startFree = useSession((s) => s.startFree);
  if (!data) return null;
  const { active, last, profile, now, today, routines } = data;
  const goal = profile?.weeklyGoal ?? 3;
  const greeting = `${greetingFor(now)}${profile?.name ? `, ${profile.name}` : ''}`;
  const free = () => beginWorkout(startFree);
  const level = levelFor(data.llama);
  const learn = data.exerciseOfDay;
  const learnInfo = getExercise(learn);

  const header = (
    <Appear index={0}>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {dateLabel(now)}
          </Text>
          <Text variant="tituloXL">{greeting}</Text>
        </View>
        <PressableScale accessibilityRole="button" accessibilityLabel="Ver logros" onPress={() => router.push('/achievements')} style={styles.llama}>
          <Ionicons name="flame" size={18} color={colors.coral} />
          <View>
            <Text variant="cuerpoFuerte">{formatInt(data.llama)}</Text>
            <Text variant="pestana" color={colors.textoSecundario}>
              {level.name}
            </Text>
          </View>
        </PressableScale>
      </View>
      <View style={styles.brioRow}>
        <View style={styles.brio}>
          <GlowBackground size={190} />
          <BrioAlive size={92} mood={moodFor(data)} />
        </View>
        <SpeechBubble text={data.phrase} />
      </View>
    </Appear>
  );

  const learnCard = learnInfo ? (
    <Appear index={6}>
      <SectionHeader title="Aprende hoy" link="Ver cómo se hace" onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: learn } })} />
      <Card bordered style={styles.learn}>
        <ExerciseAnimation id={learn} />
        <Text variant="tituloM">{learnInfo.name}</Text>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {capitalize(learnInfo.target)} · {learnInfo.equipment}
        </Text>
        {learnInfo.steps[0] ? (
          <View style={styles.step}>
            <View style={styles.stepNum}>
              <Text variant="etiqueta" color={colors.sobreAcento}>
                1
              </Text>
            </View>
            <Text style={styles.flex}>{learnInfo.steps[0]}</Text>
          </View>
        ) : null}
      </Card>
    </Appear>
  ) : null;

  // Nothing saved yet: Brio, the ways to start, and something to learn.
  if (!last && !active && routines.length === 0) {
    return (
      <Screen tab background="home">
        {header}
        <Appear index={1}>
          <Card color={colors.destacado} style={styles.startCard}>
            <Text variant="tituloL">Tu primer entreno</Text>
            <Text color={colors.textoSecundario}>Arma una rutina a tu medida o entrena libre y la vas armando sobre la marcha.</Text>
            <Button label="Crear mi primera rutina" icon="add" onPress={() => openRoutineEditor(null)} />
            <Button label="Entreno libre" icon="flash-outline" variant="outline" onPress={free} />
            <Pressable accessibilityRole="link" onPress={() => router.push('/routines/templates')} style={styles.link}>
              <Text variant="cuerpoFuerte" color={colors.principal}>
                o empieza con una plantilla
              </Text>
            </Pressable>
          </Card>
        </Appear>
        <Appear index={2}>
          <BodyCard />
        </Appear>
        {learnCard}
      </Screen>
    );
  }

  // Today: workout in progress, routine planned for today, or a rest day with the option to train anyway.
  const heroRoutine = data.plannedToday;
  const heroIds = active
    ? active.exercises.map((e) => e.exerciseId)
    : heroRoutine
      ? heroRoutine.exercises.map((e) => e.exerciseId)
      : today?.kind === 'routine'
        ? today.routine.exercises.map((e) => e.exerciseId)
        : (today?.session.exercises.map((e) => e.exerciseId) ?? []);
  const restDay = !active && !heroRoutine;
  const doneToday = data.trainedDays.has(weekdayIndex(now));
  const heroLabel = active ? 'Entreno en curso' : doneToday ? 'Hoy ya cumpliste' : heroRoutine ? 'Hoy toca' : 'Hoy es descanso según tu plan';
  const heroName = active?.name ?? heroRoutine?.name ?? (today?.kind === 'routine' ? today.routine.name : today?.session.name) ?? 'Entreno libre';
  const heroMeta = active
    ? `${active.exercises.length} ejercicios · ${active.exercises.flatMap((e) => e.sets).filter((x) => x.doneAt !== null).length} series hechas`
    : heroRoutine
      ? `${heroRoutine.exercises.length} ejercicios · ${totalSets(heroRoutine)} series`
      : today
        ? `Si te provoca: ${today.kind === 'routine' ? today.routine.name : `repetir ${today.session.name}`}`
        : '';
  const start = () => {
    if (active) continueWorkout();
    else if (heroRoutine) beginWorkout(() => startRoutine(heroRoutine));
    else if (today?.kind === 'routine') beginWorkout(() => startRoutine(today.routine));
    else if (today?.kind === 'repeat') beginWorkout(() => startRepeat(today.session));
    else free();
  };

  const next = nextReminderAt(profile?.reminder ?? null, now);
  const nextRoutine = next ? routines.find((r) => r.days.includes(weekdayIndex(next))) : undefined;
  const hasNumbers = data.lastRecord || data.weekVolumeKg > 0 || data.dailyStreak > 1;
  const plannedDays = new Map<number, Routine>();
  for (const r of routines) for (const d of r.days) if (!plannedDays.has(d)) plannedDays.set(d, r);

  return (
    <Screen tab background="home">
      {header}

      <Appear index={1}>
        <ExercisePhoto id={heroIds[0] ?? null} style={styles.hero}>
          <View style={styles.heroBody}>
            <View style={styles.heroLabel}>
              <Ionicons name={active ? 'pulse' : doneToday ? 'checkmark-circle' : restDay ? 'moon' : 'flame'} size={14} color={colors.sobrePrincipal} />
              <Text variant="pestana" color={colors.sobrePrincipal}>
                {heroLabel}
              </Text>
            </View>
            <Text variant="tituloXL">{doneToday && !active ? '¡Bien hecho hoy!' : restDay ? 'Recupera energía' : heroName}</Text>
            <Text color={colors.textoSecundario}>{heroMeta}</Text>
            {heroIds.length && !restDay ? <ThumbStrip ids={heroIds} size={40} max={6} /> : null}
            <View style={styles.heroActions}>
              <Button label={active ? 'Continuar' : restDay ? 'Entrenar igual' : 'Empezar'} icon="play" height={52} style={styles.flex} onPress={start} />
              {!active ? <Button label="Libre" icon="flash-outline" variant="outline" height={52} onPress={free} /> : null}
            </View>
          </View>
        </ExercisePhoto>
      </Appear>

      <Appear index={2}>
        <BodyCard />
      </Appear>

      {/* Week: plan (outline with routine initial) vs trained (filled). Real data even before the first workout. */}
      <Appear index={2}>
        <Card bordered style={styles.week} accessibilityLabel="Ver racha y logros" onPress={() => router.push('/achievements')}>
          <ProgressRing progress={data.trainedDays.size / goal} size={86} stroke={8}>
            <AnimatedNumber value={data.trainedDays.size} variant="tituloL" />
            <Text variant="pestana" color={colors.textoSecundario}>
              de {goal}
            </Text>
          </ProgressRing>
          <View style={styles.flex}>
            <View style={styles.weekHead}>
              <Text variant="tituloM">Tu semana</Text>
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
                const plan = plannedDays.get(d);
                const isToday = d === weekdayIndex(now);
                return (
                  <View key={l} style={styles.dayCol}>
                    <Text variant="pestana" color={isToday ? colors.principal : colors.textoSecundario}>
                      {l}
                    </Text>
                    <View style={[styles.day, plan && styles.dayPlanned, on && styles.dayOn, isToday && !on && styles.dayToday]}>
                      {on ? (
                        <Ionicons name="checkmark" size={14} color={colors.sobrePrincipal} />
                      ) : plan ? (
                        <Text variant="pestana" color={colors.texto}>
                          {plan.name.charAt(0).toUpperCase()}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {data.trainedDays.size >= goal
                ? '¡Semana cumplida!'
                : `${goal - data.trainedDays.size} ${goal - data.trainedDays.size === 1 ? 'entreno' : 'entrenos'} para cerrar la semana`}
            </Text>
          </View>
        </Card>
      </Appear>

      {routines.length ? (
        <Appear index={3}>
          <SectionHeader title="Tus rutinas" link="Ver todas" onPress={() => router.navigate('/routines')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
            {routines.map((r) => (
              <View key={r.id}>
                <ExercisePhoto id={r.exercises[0]?.exerciseId ?? null} style={styles.routineCard} fade={colors.superficie}>
                  <View style={styles.routineBody}>
                    <PressableScale accessibilityRole="button" accessibilityLabel={`Abrir ${r.name}`} onPress={() => router.push({ pathname: '/routines/[id]', params: { id: String(r.id) } })}>
                      <Text variant="tituloM" numberOfLines={1}>
                        {r.name}
                      </Text>
                      <Text variant="etiqueta" color={colors.textoSecundario}>
                        {r.exercises.length} ejercicios{r.days.length ? ` · ${r.days.map((d) => LABELS[d]).join(' ')}` : ''}
                      </Text>
                    </PressableScale>
                    <View style={styles.routineFoot}>
                      <ThumbStrip ids={r.exercises.map((e) => e.exerciseId)} size={28} max={4} />
                      {r.exercises.length ? (
                        <PressableScale accessibilityRole="button" accessibilityLabel={`Empezar ${r.name}`} onPress={() => beginWorkout(() => startRoutine(r))} style={styles.play}>
                          <Ionicons name="play" size={16} color={colors.sobrePrincipal} />
                        </PressableScale>
                      ) : null}
                    </View>
                  </View>
                </ExercisePhoto>
              </View>
            ))}
            <PressableScale accessibilityRole="button" accessibilityLabel="Crear rutina" onPress={() => openRoutineEditor(null)} style={[styles.routineCard, styles.newRoutine]}>
              <Ionicons name="add-circle" size={32} color={colors.principal} />
              <Text variant="cuerpoFuerte" color={colors.principal}>
                Nueva rutina
              </Text>
            </PressableScale>
          </ScrollView>
        </Appear>
      ) : null}

      {hasNumbers ? (
        <Appear index={4}>
          <SectionHeader title="Tus números" link="Ver progreso" onPress={() => router.navigate('/progress')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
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

      <Appear index={5}>
        <Card color={colors.destacado} style={styles.level} accessibilityLabel="Ver logros" onPress={() => router.push('/achievements')}>
          <BrioAlive size={52} mood="orgulloso" />
          <View style={styles.flex}>
            <Text variant="cuerpoFuerte">
              {level.name} · nivel {level.level}
            </Text>
            <LevelBar label={level.next ? `Siguiente: ${level.next.unlock}` : '¡Nivel máximo!'} value={data.llama} max={level.next?.from ?? null} />
          </View>
        </Card>
      </Appear>

      {learnCard}

      {last ? (
        <Appear index={7}>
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

      {next && profile?.reminder ? (
        <Appear index={8}>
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
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.m },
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
  brioRow: { flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: space.m },
  brio: { width: 104, height: 124, alignItems: 'center', justifyContent: 'center' },
  startCard: { gap: space.m, padding: space.xl },
  link: { alignSelf: 'center', paddingVertical: space.s },
  hero: { borderRadius: radius.l, minHeight: 260, justifyContent: 'flex-end' },
  heroBody: { padding: space.l, gap: space.s, paddingTop: 90 },
  heroLabel: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: colors.principal, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  heroActions: { flexDirection: 'row', gap: space.s, marginTop: space.s },
  week: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  weekHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: colors.principal, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: space.s },
  dayCol: { alignItems: 'center', gap: 4 },
  day: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.fondo, alignItems: 'center', justifyContent: 'center' },
  dayPlanned: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.textoSecundario },
  dayOn: { backgroundColor: colors.principal, borderWidth: 0 },
  dayToday: { borderWidth: 1.5, borderStyle: 'solid', borderColor: colors.principal },
  carousel: { gap: space.m, paddingRight: space.xl },
  routineCard: { width: 210, height: 168, borderRadius: radius.l, justifyContent: 'flex-end' },
  routineBody: { padding: space.m, gap: 4 },
  routineFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  play: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.principal, alignItems: 'center', justifyContent: 'center' },
  newRoutine: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.principal, alignItems: 'center', justifyContent: 'center', gap: space.s },
  number: { width: 168, minHeight: 132 },
  numberHead: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  level: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  learn: { gap: space.s },
  step: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start', marginTop: space.xs },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.cielo, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  bell: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.cielo, alignItems: 'center', justifyContent: 'center' },
});
