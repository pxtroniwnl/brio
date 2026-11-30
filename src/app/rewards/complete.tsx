import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { findRecords, levelFor } from '@/domain/rewards';
import { formatKg, formatVolume, summarize } from '@/domain/workout';
import { ExerciseLink } from '@/features/exercises/ExerciseLink';
import { totalLlama } from '@/persistence/repos/rewardsRepo';
import { getFinishedSessionsSince, getPreviousSameName, getSession } from '@/persistence/repos/sessionRepo';
import { Badge } from '@/ui/components/Badge';
import { AnimatedNumber } from '@/ui/motion/AnimatedNumber';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Confetti } from '@/ui/components/Confetti';
import { LevelBar, formatInt } from '@/ui/components/LevelBar';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

/** Frame "7a · Entreno completo": shown after a valid workout. */
export default function WorkoutComplete() {
  const p = useLocalSearchParams<{ id: string; llama?: string; level?: string; week?: string }>();
  const data = useMemo(() => {
    const s = getSession(Number(p.id))!;
    const history = getFinishedSessionsSince(0).filter((h) => h.startedAt < s.startedAt);
    const records = findRecords(history, s);
    const previousBest = (exerciseId: string, reps: number) =>
      Math.max(0, ...history.flatMap((h) => h.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((x) => x.doneAt !== null).map((x) => (x.reps >= reps ? x.weightKg : 0)))));
    return { s, sum: summarize(s, getPreviousSameName(s)), records, previousBest, total: totalLlama() };
  }, [p.id]);
  const { s, sum, records, previousBest, total } = data;
  const level = levelFor(total);
  const pct = sum.vsPrevious && sum.volumeKg - sum.vsPrevious.volumeKg > 0 ? Math.round((sum.vsPrevious.volumeKg / (sum.volumeKg - sum.vsPrevious.volumeKg)) * 100) : null;
  const top = records.reduce<(typeof records)[number] | null>((a, r) => (!a || r.weightKg > a.weightKg ? r : a), null);

  const next = () => (p.level ? router.replace({ pathname: '/rewards/level', params: { level: p.level } }) : router.dismissTo('/'));

  return (
    <View style={styles.root}>
      <Screen footer={<Button label="Seguir" onPress={next} />}>
        <View style={styles.hero}>
          <BrioAlive size={170} mood="orgulloso" cheer={1} />
          <Text variant="tituloXL">¡Entreno completo!</Text>
          <Text color={colors.textoSecundario}>
            {s.name} · {sum.durationMin} min{p.week ? ` · semana ${p.week} cumplida` : ''}
          </Text>
        </View>
        <View style={styles.row}>
          <Card bordered style={styles.flex}>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Volumen
            </Text>
            <AnimatedNumber value={sum.volumeKg} format={formatVolume} />
            {pct !== null ? (
              <Text variant="etiqueta" color={colors.cielo}>
                {pct >= 0 ? '+' : ''}
                {pct} %
              </Text>
            ) : null}
          </Card>
          {records.length ? (
          <Card bordered style={styles.flex}>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Récords
            </Text>
            <AnimatedNumber value={records.length} />
            <Text variant="etiqueta" color={colors.cielo}>
              nuevos
            </Text>
          </Card>
          ) : null}
        </View>
        {top ? (
          <Card bordered style={styles.recordRow}>
            <View style={styles.flex}>
              <ExerciseLink id={top.exerciseId} size={40} />
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {formatKg(top.weightKg)} × {top.reps}
                {previousBest(top.exerciseId, top.reps) ? ` · antes ${formatKg(previousBest(top.exerciseId, top.reps))}` : ''}
              </Text>
            </View>
            <Badge label="Récord" color={colors.coral} />
          </Card>
        ) : null}
        <Card bordered accessibilityLabel="Ver logros" onPress={() => router.push('/achievements')}>
          <AnimatedNumber value={Number(p.llama ?? 0)} format={(v) => `+${formatInt(v)} llama`} variant="tituloL" color={colors.principal} duration={1400} />
          <LevelBar label={`${level.name} · nivel ${level.level}`} value={total} max={level.next?.from ?? null} />
        </Card>
      </Screen>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.fondo },
  hero: { alignItems: 'center', gap: space.s, paddingTop: space.l },
  row: { flexDirection: 'row', gap: space.m },
  flex: { flex: 1, gap: space.xs },
  recordRow: { flexDirection: 'row', alignItems: 'center' },
});
