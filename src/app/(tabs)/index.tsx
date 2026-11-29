import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { Session } from '@/domain/types';
import { weekdayIndex, weekdayName } from '@/domain/week';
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
const todayLabel = (d: Date) => `${capitalize(weekdayName(d.getTime()))}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;

const estimateMin = (s: Session) =>
  Math.max(5, Math.round(((s.endedAt ?? s.startedAt) - s.startedAt) / 60000 / 5) * 5);

export default function Home() {
  const data = useHomeData();
  const { startFree, startRepeat, resume } = useSession();
  if (!data) return null;
  const { active, last, profile, trainedDays } = data;

  const trainNow = () => {
    startFree();
    router.push('/session/active');
    router.push('/session/pick-exercise');
  };

  return (
    <Screen>
      <View>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {todayLabel(new Date(data.now))}
        </Text>
        <Text variant="tituloXL">¡Hola!</Text>
      </View>

      {active ? (
        <Card color={colors.principal}>
          <Text variant="etiqueta" color={colors.sobrePrincipal}>
            Tienes un entreno en curso
          </Text>
          <Text variant="tituloL" color={colors.sobrePrincipal}>
            {active.name}
          </Text>
          <Button
            label="Continuar ▸"
            variant="secondary"
            onPress={() => {
              resume();
              router.push('/session/active');
            }}
          />
        </Card>
      ) : last ? (
        <Card style={styles.today}>
          <BrioAvatar size={84} />
          <View style={styles.flex}>
            <Text variant="etiqueta" color={colors.principal}>
              Repetir última sesión
            </Text>
            <Text variant="tituloL">
              {last.name} ({weekdayName(last.startedAt)})
            </Text>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {last.exercises.length} ejercicios · ~{estimateMin(last)} min
            </Text>
            <Button
              label="Empezar ▸"
              onPress={() => {
                startRepeat(last);
                router.push('/session/active');
              }}
              style={styles.cta}
            />
          </View>
        </Card>
      ) : (
        <Card color={colors.cielo} style={styles.today}>
          <BrioAvatar size={84} />
          <View style={styles.flex}>
            <Text variant="tituloM" color={colors.sobreAcento}>
              ¡Listo, ya nos conocemos!
            </Text>
            <Text color={colors.sobreAcento}>Empieza tu primer entreno, sin crear rutina.</Text>
          </View>
        </Card>
      )}

      {!active ? (
        <Button label={last ? 'Entreno libre' : 'Entrenar ahora'} variant={last ? 'secondary' : 'primary'} onPress={trainNow} />
      ) : null}

      {last ? (
        <>
          <Text variant="tituloM">Esta semana</Text>
          <Card>
            <WeekDots trained={trainedDays} today={weekdayIndex(data.now)} />
            <Text>
              {trainedDays.size} de {profile?.weeklyGoal ?? 3} entrenos.
              {trainedDays.size >= (profile?.weeklyGoal ?? 3) ? ' ¡Meta cumplida!' : ''}
            </Text>
          </Card>
          <Text variant="tituloM">Tus números</Text>
          <Card color={colors.principal} style={styles.half}>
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
        </>
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="analytics-outline" size={24} color={colors.textoSecundario} />
          <Text color={colors.textoSecundario} style={styles.center}>
            Tu racha y tus números aparecen después de tu primer entreno.
          </Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  today: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flex: { flex: 1, gap: space.xs },
  cta: { marginTop: space.s, height: 48 },
  half: { alignSelf: 'flex-start', minWidth: '48%' },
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
