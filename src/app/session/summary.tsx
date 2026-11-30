import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { findRecords } from '@/domain/rewards';
import { formatKg, formatVolume, MIN_SETS_FOR_VALID_WORKOUT, summarize } from '@/domain/workout';
import { ExerciseLink } from '@/features/exercises/ExerciseLink';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { getFinishedSessionsSince, getPreviousSameName, getSession } from '@/persistence/repos/sessionRepo';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { IconButton } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { AnimatedNumber } from '@/ui/motion/AnimatedNumber';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { colors, space } from '@/ui/tokens';

const signed = (n: number, fmt: (v: number) => string) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt(Math.abs(n))}`;

/** Frame "3b · Resumen de sesión". Also opened from Historial (without reward params). */
export default function Summary() {
  const params = useLocalSearchParams<{ id: string; llama?: string; level?: string; week?: string }>();
  const data = useMemo(() => {
    const session = getSession(Number(params.id));
    if (!session) return null;
    const history = getFinishedSessionsSince(0).filter((h) => h.startedAt < session.startedAt);
    return { session, sum: summarize(session, getPreviousSameName(session)), records: findRecords(history, session) };
  }, [params.id]);
  if (!data) return null;
  const { session, sum, records } = data;
  const fresh = params.llama !== undefined;

  const exit = () => {
    if (fresh && sum.valid)
      router.replace({ pathname: '/rewards/complete', params: { id: params.id, llama: params.llama, level: params.level, week: params.week } });
    else if (fresh) router.dismissTo('/');
    else router.back();
  };
  const share = () =>
    Share.share({
      message: `${session.name} en ${sum.durationMin} min: ${sum.sets} series y ${formatVolume(sum.volumeKg)} levantados. Registrado con Brio.`,
    });
  const best = records.reduce<(typeof records)[number] | null>((a, r) => (!a || r.weightKg > a.weightKg ? r : a), null);
  const closedWeek = params.week ? ' Hoy cerraste la semana.' : '';

  return (
    <Screen
      footer={
        <>
          <Button label="Guardar y salir" onPress={exit} />
          <Button label="Compartir mi sesión" variant="outline" onPress={share} />
        </>
      }
    >
      <View style={styles.header}>
        <IconButton icon="close" label="Cerrar" onPress={exit} />
      </View>

      <Card color={colors.coral} style={styles.celebration}>
        <BrioAlive size={90} mood="orgulloso" cheer={1} />
        <View style={styles.flex}>
          <Text variant="tituloL" color={colors.sobreAcento}>
            ¡Sesión terminada!
          </Text>
          <Text color={colors.sobreAcento}>
            {session.name} en {sum.durationMin} min.
            {sum.valid ? closedWeek : ` Con menos de ${MIN_SETS_FOR_VALID_WORKOUT} series no cuenta para tu racha.`}
          </Text>
        </View>
      </Card>

      <View style={styles.numbers}>
        <Stat label="Volumen" value={sum.volumeKg} format={formatVolume} />
        <Stat label="Series" value={sum.sets} />
        {records.length ? <Stat label="Récords" value={records.length} /> : null}
      </View>

      {best ? (
        <Card color={colors.principal} style={styles.record}>
          <View style={styles.trophy}>
            <Ionicons name="trophy-outline" size={20} color={colors.principal} />
          </View>
          <View style={styles.flex}>
            <Text variant="etiqueta" color={colors.sobrePrincipal}>
              Nuevo récord
            </Text>
            <Text variant="tituloM" color={colors.sobrePrincipal}>
              {exerciseName(best.exerciseId)} · {formatKg(best.weightKg)} × {best.reps}
            </Text>
          </View>
          <Pressable accessibilityRole="link" accessibilityLabel="Ver cómo se hace" onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: best.exerciseId } })}>
            <ExerciseThumb id={best.exerciseId} size={44} />
          </Pressable>
        </Card>
      ) : null}

      {sum.vsPrevious ? (
        <Card bordered>
          <Text variant="tituloM">Contra la vez pasada</Text>
          <Line label="Volumen" value={signed(sum.vsPrevious.volumeKg, formatVolume)} />
          <Line label="Duración" value={signed(sum.vsPrevious.durationMin, (v) => `${v} min`)} />
          {sum.vsPrevious.exercises.map((e) => (
            <View key={e.exerciseId} style={styles.line}>
              <ExerciseLink id={e.exerciseId} size={28} variant="cuerpo" />
              <Text variant="cuerpoFuerte">{signed(e.deltaKg, formatKg)}</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

function Stat({ label, value, format }: { label: string; value: number; format?: (v: number) => string }) {
  return (
    <Card bordered style={styles.flex}>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {label}
      </Text>
      <AnimatedNumber value={value} format={format} variant="tituloL" />
    </Card>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Text color={colors.textoSecundario}>{label}</Text>
      <Text variant="cuerpoFuerte">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'flex-end' },
  celebration: { flexDirection: 'row', alignItems: 'center', gap: space.l, paddingVertical: space.xl },
  numbers: { flexDirection: 'row', gap: space.s },
  flex: { flex: 1, gap: space.xs },
  record: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  trophy: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.sobrePrincipal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.s },
});
