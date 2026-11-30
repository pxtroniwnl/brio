import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { bestMark, e1rmSeries, entriesOf, nextSuggestion, trend, TREND_LABEL } from '@/domain/progress';
import { formatKg } from '@/domain/workout';
import { axisLabels, capitalize, shortDate } from '@/features/progress/format';
import { ExerciseLink } from '@/features/exercises/ExerciseLink';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';
import { AreaChart } from '@/ui/components/AreaChart';
import { Badge } from '@/ui/components/Badge';
import { BrioTip } from '@/ui/components/BrioTip';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { useOnce } from '@/ui/useNow';
import { colors, space } from '@/ui/tokens';

const DAY = 24 * 3600 * 1000;
const WEEKDAY = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

/** Summary of one session's sets: "4 × 8 · 95 kg". */
function setsLabel(sets: { weightKg: number; reps: number }[]) {
  const top = sets.reduce((a, b) => (b.weightKg > a.weightKg ? b : a));
  return `${sets.length} × ${top.reps} · ${formatKg(top.weightKg)}`;
}

/** Frame "4b · Detalle de ejercicio" (PRD story 10). */
export default function ExerciseProgress() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useOnce(() => {
    const sessions = getFinishedSessionsSince(0);
    const now = Date.now();
    const from = now - 91 * DAY;
    const series = e1rmSeries(sessions, id, from);
    return {
      now,
      from,
      series,
      best: bestMark(sessions, id),
      entries: entriesOf(sessions, id).reverse().slice(0, 5),
      trend: trend(sessions, id, now),
      next: nextSuggestion(sessions, id, now),
    };
  });
  const latest = data.series[data.series.length - 1]?.e1rm ?? 0;
  const delta = data.series.length > 1 ? latest - data.series[0].e1rm : 0;

  return (
    <Screen>
      <Header title={exerciseName(id)} />
      <Card bordered>
        <ExerciseLink id={id} size={56} variant="cuerpoFuerte" />
        <Text variant="etiqueta" color={colors.principal}>
          Toca para ver cómo se hace
        </Text>
      </Card>
      <View style={styles.row}>
        <Card color={colors.principal} style={styles.flex}>
          <Text variant="etiqueta" color={colors.sobrePrincipal}>
            Mejor marca
          </Text>
          <Text variant="tituloL" color={colors.sobrePrincipal}>
            {data.best ? `${formatKg(data.best.weightKg)} × ${data.best.reps}` : '—'}
          </Text>
          {data.best ? (
            <Text variant="etiqueta" color={colors.sobrePrincipal}>
              {WEEKDAY[new Date(data.best.t).getDay()]} {shortDate(data.best.t).split(' ').slice(1).join(' ')}
            </Text>
          ) : null}
        </Card>
        <Card bordered style={styles.flex}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Fuerza estimada
          </Text>
          <Text variant="tituloL">{latest ? formatKg(Math.round(latest)) : '—'}</Text>
          <Text variant="etiqueta">{delta ? `${delta > 0 ? '+' : '−'}${formatKg(Math.abs(Math.round(delta)))} en 3 meses` : '1RM estimado'}</Text>
        </Card>
      </View>
      <Card bordered>
        <AreaChart points={data.series.map((p) => ({ t: p.t, v: p.e1rm }))} fill="#4A5560" line={colors.principal} dot={colors.coral} labels={axisLabels(data.from, data.now)} />
      </Card>
      <Text variant="tituloM">Últimas sesiones</Text>
      {data.entries.map((e, i) => {
        const prev = data.entries[i + 1];
        const top = (x: typeof e) => x.sets.reduce((a, b) => (b.weightKg > a.weightKg ? b : a));
        const dKg = prev ? top(e).weightKg - top(prev).weightKg : 0;
        const dReps = prev && dKg === 0 ? top(e).reps - top(prev).reps : 0;
        return (
          <Card key={e.t} bordered style={styles.session}>
            <View style={styles.flex}>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {capitalize(shortDate(e.t))}
              </Text>
              <Text variant="cuerpoFuerte">{setsLabel(e.sets)}</Text>
            </View>
            {dKg > 0 ? <Badge label={`+${formatKg(dKg)}`} color={colors.cielo} /> : dReps > 0 ? <Badge label={`+${dReps} rep`} color={colors.cielo} /> : null}
          </Card>
        );
      })}
      {data.next ? (
        <BrioTip
          text={
            data.trend === 'subiendo'
              ? `${TREND_LABEL.subiendo}: vas mejorando. La próxima ${data.next}.`
              : data.trend === 'pocosDatos'
                ? `${TREND_LABEL.pocosDatos}: sigue registrando para ver tu tendencia. La próxima ${data.next}.`
                : `${TREND_LABEL[data.trend]}. La próxima, ${data.next}.`
          }
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.m },
  flex: { flex: 1, gap: 4 },
  session: { flexDirection: 'row', alignItems: 'center' },
});
