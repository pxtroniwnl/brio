import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Goal, Session } from '@/domain/types';
import { formatTime, nextReminderAt, weekdayIndex, weekdayName } from '@/domain/week';
import { formatVolume } from '@/domain/workout';
import { useHomeData } from '@/features/home/useHomeData';
import { WeekDots } from '@/features/home/WeekDots';
import { useSession } from '@/features/session/store';
import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dateLabel = (t: number) => {
  const d = new Date(t);
  return `${capitalize(weekdayName(t))}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
};
const GOAL_LABEL: Record<Goal, string> = { muscle: 'Músculo', strength: 'Fuerza', fat_loss: 'Definición', health: 'Salud' };

const estimateMin = (s: Session) => Math.max(5, Math.round(((s.endedAt ?? s.startedAt) - s.startedAt) / 60000 / 5) * 5);

export default function Home() {
  const data = useHomeData();
  const { startFree, startRepeat, resume } = useSession();
  if (!data) return null;
  const { active, last, profile, trainedDays, now } = data;
  const goal = profile?.weeklyGoal ?? 3;
  const next = nextReminderAt(profile?.reminder ?? null, now);

  const header = (
    <View>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {dateLabel(now)}
      </Text>
      <Text variant="tituloXL">Hola</Text>
    </View>
  );

  // Frame "2b · Inicio vacío"
  if (!last && !active) {
    return (
      <Screen>
        {header}
        <Card color={colors.cielo} style={styles.row}>
          <BrioAvatar size={96} />
          <View style={styles.flex}>
            <Text variant="tituloM" color={colors.sobreAcento}>
              ¡Listo, ya nos conocemos!
            </Text>
            <Text color={colors.sobreAcento}>Elige cómo quieres empezar tu primer entreno.</Text>
          </View>
        </Card>
        <Card color={colors.principal}>
          <Text variant="etiqueta" color={colors.sobrePrincipal}>
            Recomendado para ti
          </Text>
          <Text variant="tituloL" color={colors.sobrePrincipal}>
            {GOAL_LABEL[profile?.goal ?? 'strength']} · {goal} días
          </Text>
          <Text color={colors.sobrePrincipal}>Una plantilla lista según tu encuesta. La puedes editar después.</Text>
        </Card>
        <Card
          style={[styles.row, styles.bordered]}
          accessibilityLabel="Crear mi propia rutina"
          onPress={() => {
            // shortcut: opens a free session until routines exist (phase 2).
            startFree();
            router.push('/session/active');
            router.push('/session/pick-exercise');
          }}
        >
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

  // Frame "2 · Inicio"
  return (
    <Screen>
      {header}

      <Card style={styles.row}>
        <BrioAvatar size={110} />
        <View style={styles.flex}>
          <Text variant="etiqueta" color={colors.principal}>
            {active ? 'Entreno en curso' : 'Entrenamiento de hoy'}
          </Text>
          <Text variant="tituloL">{(active ?? last)!.name}</Text>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {(active ?? last)!.exercises.length} ejercicios{last && !active ? ` · ~${estimateMin(last)} min` : ''}
          </Text>
          <Button
            label={active ? 'Continuar ▶' : 'Empezar ▶'}
            style={styles.cta}
            onPress={() => {
              if (active) resume();
              else startRepeat(last!);
              router.push('/session/active');
            }}
          />
        </View>
      </Card>

      <SectionHeader title="Esta semana" link="Ver historial" />
      <Card style={styles.bordered}>
        <WeekDots trained={trainedDays} today={weekdayIndex(now)} />
        <Text>
          {trainedDays.size} de {goal} entrenos.
        </Text>
      </Card>

      <SectionHeader title="Tus números" link="Ver progreso" />
      <View style={styles.numbers}>
        <Card color={colors.coral} style={styles.flex}>
          <Text variant="etiqueta" color={colors.sobreAcento}>
            Último récord
          </Text>
          <Text variant="cifra" color={colors.sobreAcento}>
            —
          </Text>
          <Text variant="etiqueta" color={colors.sobreAcento}>
            Aún sin récords
          </Text>
        </Card>
        <Card color={colors.principal} style={styles.flex}>
          <Text variant="etiqueta" color={colors.sobrePrincipal}>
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

      <Card style={[styles.row, styles.bordered]}>
        <View style={styles.bell}>
          <Ionicons name="notifications-outline" size={20} color={colors.sobreAcento} />
        </View>
        <View style={styles.flex}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Próximo entreno · Brio te avisa
          </Text>
          <Text variant="cuerpoFuerte">
            {next && profile?.reminder
              ? `${capitalize(weekdayName(next))} ${formatTime(profile.reminder.time)}${last ? ` · ${last.name}` : ''}`
              : 'Sin aviso programado'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textoSecundario} />
      </Card>
    </Screen>
  );
}

function SectionHeader({ title, link }: { title: string; link: string }) {
  return (
    <View style={styles.section}>
      <Text variant="tituloM">{title}</Text>
      {/* shortcut: history and progress land in phase 4; both links open the Progreso tab. */}
      <Pressable accessibilityRole="link" hitSlop={8} onPress={() => router.navigate('/progress')}>
        <Text variant="etiqueta" color={colors.principal}>
          {link}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flex: { flex: 1, gap: space.xs },
  bordered: { borderWidth: 1, borderColor: colors.borde },
  cta: { marginTop: space.s, height: 48 },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  numbers: { flexDirection: 'row', gap: space.m },
  bell: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
