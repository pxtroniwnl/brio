import { StyleSheet, View } from 'react-native';

import { weeklyStreak } from '@/domain/rewards';
import { weekStart } from '@/domain/week';
import { isValidWorkout } from '@/domain/workout';
import { getProfile } from '@/persistence/repos/profileRepo';
import { getKv } from '@/persistence/repos/rewardsRepo';
import { getFinishedSessionsSince, getSourceCounts } from '@/persistence/repos/sessionRepo';
import { monitoringEnabled } from '@/features/monitoring/sentry';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { useOnce } from '@/ui/useNow';
import { colors, space } from '@/ui/tokens';

const WEEK = 7 * 24 * 3600 * 1000;

/** Hidden "Estadísticas de prueba" (PRD success metrics). Testers send a screenshot weekly. */
export default function TestStats() {
  const m = useOnce(() => {
    const now = Date.now();
    const installed = getKv<number>('installedAt', now);
    const sessions = getFinishedSessionsSince(0).filter((s) => s.startedAt >= installed);
    const goal = getProfile()?.weeklyGoal ?? 3;
    const weeks = Math.max(1, Math.round((weekStart(now) - weekStart(installed)) / WEEK));
    const met = weeklyStreak(sessions, goal, now).metWeeks;
    const sources = getSourceCounts();
    const started = Object.values(sources).reduce((a, b) => a + b, 0) - (sources.import ?? 0);
    const setSeconds = getKv<number[]>('stats:setSeconds', []);
    const median = setSeconds.length ? [...setSeconds].sort((a, b) => a - b)[Math.floor(setSeconds.length / 2)] : null;
    const visits = getKv<number[]>('stats:progressVisits', []).filter((t) => t >= installed);
    const week4 = sessions.some((s) => isValidWorkout(s) && s.startedAt >= installed + 3 * WEEK && s.startedAt < installed + 4 * WEEK);
    return [
      ['Registró en la semana 4', week4 ? 'Sí' : 'No (aún)'],
      ['Semanas cumplidas', `${Math.round((met / weeks) * 100)} % (${met} de ${weeks})`],
      ['Tiempo para anotar una serie', median !== null ? `${median.toFixed(1)} s (mediana)` : 'Sin datos'],
      ['Encuesta completada', getProfile() ? 'Sí' : 'No'],
      ['Uso de "repetir última sesión"', started ? `${Math.round(((sources.repeat ?? 0) / started) * 100)} %` : 'Sin datos'],
      ['Visitas a Progreso por semana', (visits.length / weeks).toFixed(1)],
      ['Días desde la instalación', String(Math.floor((now - installed) / (WEEK / 7)))],
    ];
  });
  return (
    <Screen
      footer={
        monitoringEnabled ? (
          <Button
            label="Enviar error de prueba a Sentry"
            variant="outline"
            onPress={() => {
              // A real uncaught error, so it goes through the same path as a crash would.
              throw new Error(`Sentry test error ${Date.now()}`);
            }}
          />
        ) : undefined
      }
    >
      <Header title="Estadísticas de prueba" />
      <Text color={colors.textoSecundario}>Toma una captura y envíala al final de cada semana.</Text>
      <Card bordered style={styles.list}>
        {m.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.flex}>{label}</Text>
            <Text variant="cuerpoFuerte">{value}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.m },
  row: { flexDirection: 'row', gap: space.m },
  flex: { flex: 1 },
});
