import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Goal, Session } from '@/domain/types';
import { formatTime, nextReminderAt, weekdayIndex, weekdayName } from '@/domain/week';
import { formatKg, formatVolume } from '@/domain/workout';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { type HomeData, useHomeData } from '@/features/home/useHomeData';
import { WeekDots } from '@/features/home/WeekDots';
import { openRoutineEditor } from '@/features/routines/draft';
import { applyTemplate, TEMPLATES } from '@/features/routines/templates';
import { useSession } from '@/features/session/store';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { BrioAvatar, type BrioMood } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dateLabel = (t: number) => {
  const d = new Date(t);
  return `${capitalize(weekdayName(t))}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
};
const GOAL_LABEL: Record<Goal, string> = { muscle: 'Músculo', strength: 'Fuerza', fat_loss: 'Definición', health: 'Salud' };
const estimateMin = (s: Session) => Math.max(5, Math.round(((s.endedAt ?? s.startedAt) - s.startedAt) / 60000 / 5) * 5);

/** PRD "Estados de Brio". */
function moodFor(d: HomeData): BrioMood {
  if (d.daysSinceLast !== null && d.daysSinceLast >= 8) return 'teExtrana';
  const plannedToday = d.profile?.reminder?.days.includes(weekdayIndex(d.now)) || d.today?.kind === 'routine';
  return plannedToday ? 'conGanas' : 'feliz';
}

function weekText(d: HomeData, goal: number): string {
  const done = d.trainedDays.size;
  const today = weekdayIndex(d.now);
  if (done >= goal) return `${done} de ${goal} entrenos. ¡Semana cumplida! Vas por la número ${d.streak + 1}.`;
  if (goal - done === 1 && !d.trainedDays.has(today))
    return `${done} de ${goal} entrenos. Si vas hoy, cierras tu semana número ${d.streak + 1} seguida.`;
  return `${done} de ${goal} entrenos. Te faltan ${goal - done} para cerrar la semana.`;
}

export default function Home() {
  const data = useHomeData();
  const { startRepeat, startRoutine, resume } = useSession();
  if (!data) return null;
  const { active, last, profile, trainedDays, now, today } = data;
  const goal = profile?.weeklyGoal ?? 3;
  const next = nextReminderAt(profile?.reminder ?? null, now);
  const nextRoutine = next ? data.routines.find((r) => r.days.includes(weekdayIndex(next))) : undefined;

  const header = (
    <View style={styles.headerRow}>
      <View style={styles.flex}>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {dateLabel(now)}
        </Text>
        <Text variant="tituloXL">{profile?.name ? `Hola, ${profile.name}` : 'Hola'}</Text>
      </View>
      {profile?.name ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Perfil" onPress={() => router.navigate('/profile')} style={styles.avatar}>
          <Text variant="tituloM" color={colors.sobrePrincipal}>
            {profile.name.charAt(0).toUpperCase()}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );

  // Frame "2b · Inicio vacío"
  if (!last && !active) {
    const template = TEMPLATES.find((t) => t.days === goal) ?? TEMPLATES[0];
    return (
      <Screen>
        {header}
        <Card color={colors.cielo} style={styles.row}>
          <BrioAvatar size={96} mood="feliz" />
          <View style={styles.flex}>
            <Text variant="tituloM" color={colors.sobreAcento}>
              ¡Listo, ya nos conocemos!
            </Text>
            <Text color={colors.sobreAcento}>Elige cómo quieres empezar tu primer entreno.</Text>
          </View>
        </Card>
        <Card
          color={colors.principal}
          accessibilityLabel="Usar la plantilla recomendada"
          onPress={() => {
            applyTemplate(template);
            router.navigate('/routines');
          }}
        >
          <Text variant="etiqueta" color={colors.sobrePrincipal}>
            Recomendado para ti
          </Text>
          <Text variant="tituloL" color={colors.sobrePrincipal}>
            {GOAL_LABEL[profile?.goal ?? 'strength']} · {goal} días
          </Text>
          <Text color={colors.sobrePrincipal}>Una plantilla lista según tu encuesta. La puedes editar después.</Text>
        </Card>
        <Card bordered style={styles.row} accessibilityLabel="Crear mi propia rutina" onPress={() => openRoutineEditor(null)}>
          <View style={styles.flex}>
            <Text variant="cuerpoFuerte">Crear mi propia rutina</Text>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Elige tus ejercicios, series y peso
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textoSecundario} />
        </Card>
        <View style={styles.placeholder}>
          <Ionicons name="analytics-outline" size={24} color={colors.textoSecundario} />
          <Text color={colors.textoSecundario} style={styles.center}>
            Tu racha y tus números aparecen después de tu primer entreno.
          </Text>
        </View>
      </Screen>
    );
  }

  const heroName = active?.name ?? (today?.kind === 'routine' ? today.routine.name : today?.session.name) ?? '';
  const heroCount = active?.exercises.length ?? (today?.kind === 'routine' ? today.routine.exercises.length : today?.session.exercises.length) ?? 0;
  const heroMin = !active && today?.kind === 'repeat' ? ` · ~${estimateMin(today.session)} min` : !active && today?.kind === 'routine' ? ` · ~${heroCount * 9} min` : '';
  const start = () => {
    if (active) resume();
    else if (today?.kind === 'routine') startRoutine(today.routine);
    else if (today?.kind === 'repeat') startRepeat(today.session);
    router.push('/session/active');
  };

  // Frame "2 · Inicio"
  return (
    <Screen>
      {header}

      <Card color={colors.destacado} style={styles.row}>
        <BrioAvatar size={110} mood={moodFor(data)} />
        <View style={styles.flex}>
          <Text variant="etiqueta" color={colors.principal}>
            {active ? 'Entreno en curso' : 'Entrenamiento de hoy'}
          </Text>
          <Text variant="tituloL">{heroName}</Text>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {heroCount} ejercicios{heroMin}
          </Text>
          <Button label={active ? 'Continuar  ▶' : 'Empezar  ▶'} height={46} style={styles.cta} onPress={start} />
        </View>
      </Card>

      <SectionHeader title="Esta semana" link="Ver historial" onPress={() => router.push('/history')} />
      <Card bordered style={styles.week} accessibilityLabel="Ver logros y racha" onPress={() => router.push('/achievements')}>
        <WeekDots trained={trainedDays} today={weekdayIndex(now)} />
        <Text>{weekText(data, goal)}</Text>
      </Card>

      <SectionHeader title="Tus números" link="Ver progreso" onPress={() => router.navigate('/progress')} />
      <View style={styles.numbers}>
        <Card
          color={colors.coral}
          style={styles.flex}
          accessibilityLabel="Ver cómo se hace el ejercicio del último récord"
          onPress={data.lastRecord ? () => router.push({ pathname: '/exercise/[id]', params: { id: data.lastRecord!.exerciseId } }) : undefined}
        >
          <View style={styles.recordHead}>
            <Text variant="cuerpoFuerte" color={colors.sobreAcento} style={styles.flex}>
              Último récord
            </Text>
            {data.lastRecord ? <ExerciseThumb id={data.lastRecord.exerciseId} size={30} /> : null}
          </View>
          <Text variant="cifra" color={colors.sobreAcento}>
            {data.lastRecord ? formatKg(data.lastRecord.weightKg) : '—'}
          </Text>
          <Text variant="etiqueta" color={colors.sobreAcento}>
            {data.lastRecord
              ? `${exerciseName(data.lastRecord.exerciseId)}${data.lastRecord.deltaKg > 0 ? ` · +${formatKg(data.lastRecord.deltaKg)}` : ''}`
              : 'Aún sin récords'}
          </Text>
        </Card>
        <Card color={colors.principal} style={styles.flex}>
          <Text variant="cuerpoFuerte" color={colors.sobrePrincipal}>
            Volumen semanal
          </Text>
          <Text variant="cifra" color={colors.sobrePrincipal}>
            {formatVolume(data.weekVolumeKg)}
          </Text>
          {data.prevWeekVolumeKg > 0 ? (
            <Text variant="etiqueta" color={colors.sobrePrincipal}>
              {data.weekVolumeKg >= data.prevWeekVolumeKg ? '↑' : '↓'}{' '}
              {Math.abs(Math.round((data.weekVolumeKg / data.prevWeekVolumeKg - 1) * 100))} % vs. la semana pasada
            </Text>
          ) : null}
        </Card>
      </View>

      <Card bordered style={styles.row} accessibilityLabel="Cambiar recordatorio" onPress={() => router.push('/profile/reminder')}>
        <View style={styles.bell}>
          <Ionicons name="notifications-outline" size={20} color={colors.sobreAcento} />
        </View>
        <View style={styles.flex}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Próximo entreno · Brio te avisa
          </Text>
          <Text variant="cuerpoFuerte">
            {next && profile?.reminder
              ? `${capitalize(weekdayName(next))} ${formatTime(profile.reminder.time)}${nextRoutine ? ` · ${nextRoutine.name}` : ''}`
              : 'Sin aviso programado'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textoSecundario} />
      </Card>
    </Screen>
  );
}

function SectionHeader({ title, link, onPress }: { title: string; link: string; onPress: () => void }) {
  return (
    <View style={styles.section}>
      <Text variant="tituloM">{title}</Text>
      <Pressable accessibilityRole="link" hitSlop={8} onPress={onPress}>
        <Text variant="cuerpoFuerte" color={colors.principal}>
          {link}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.principal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flex: { flex: 1, gap: space.xs },
  cta: { marginTop: space.s },
  week: { gap: space.m, padding: space.l },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.s },
  recordHead: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  numbers: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.cielo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borde,
    borderRadius: radius.l,
    padding: space.xxl,
    alignItems: 'center',
    gap: space.s,
  },
  center: { textAlign: 'center' },
});
