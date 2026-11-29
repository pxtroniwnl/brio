import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { formatKg, formatVolume, MIN_SETS_FOR_VALID_WORKOUT, summarize } from '@/domain/workout';
import { getExercise } from '@/persistence/repos/exerciseRepo';
import { getPreviousSameName, getSession } from '@/persistence/repos/sessionRepo';
import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space, touch } from '@/ui/tokens';

const signed = (n: number, fmt: (v: number) => string) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt(Math.abs(n))}`;

/** Frame "3b · Resumen de sesión". */
export default function Summary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useMemo(() => {
    const session = getSession(Number(id));
    return session ? { session, sum: summarize(session, getPreviousSameName(session)) } : null;
  }, [id]);
  if (!data) return null;
  const { session, sum } = data;
  const exit = () => router.replace('/');
  const share = () =>
    Share.share({
      message: `${session.name} en ${sum.durationMin} min: ${sum.sets} series y ${formatVolume(sum.volumeKg)} levantados. Registrado con Brio.`,
    });

  return (
    <Screen
      footer={
        <>
          <Button label="Guardar y salir" onPress={exit} />
          <Button label="Compartir mi sesión" variant="secondary" onPress={share} />
        </>
      }
    >
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={exit} style={styles.close}>
          <Ionicons name="close" size={22} color={colors.texto} />
        </Pressable>
      </View>

      <View style={styles.celebration}>
        <BrioAvatar size={110} />
        <View style={styles.flex}>
          <Text variant="tituloL">¡Sesión terminada!</Text>
          <Text color={colors.textoSecundario}>
            {session.name} en {sum.durationMin} min.
            {sum.valid ? ' Hoy sumaste a tu semana.' : ` Con menos de ${MIN_SETS_FOR_VALID_WORKOUT} series no cuenta para tu racha.`}
          </Text>
        </View>
      </View>

      <View style={styles.numbers}>
        <Stat label="Volumen" value={formatVolume(sum.volumeKg)} />
        <Stat label="Series" value={String(sum.sets)} />
        {/* shortcut: records arrive with rewards (phase 3); shows 0 until then. */}
        <Stat label="Récords" value="0" />
      </View>

      {sum.vsPrevious ? (
        <Card style={styles.bordered}>
          <Text variant="tituloM">Contra la vez pasada</Text>
          <Line label="Volumen" value={signed(sum.vsPrevious.volumeKg, formatVolume)} />
          <Line label="Duración" value={signed(sum.vsPrevious.durationMin, (v) => `${v} min`)} />
          {sum.vsPrevious.exercises.map((e) => (
            <Line
              key={e.exerciseId}
              label={getExercise(e.exerciseId)?.name ?? e.exerciseId}
              value={signed(e.deltaKg, formatKg)}
            />
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={[styles.flex, styles.bordered]}>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {label}
      </Text>
      <Text variant="tituloL">{value}</Text>
    </Card>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Text>{label}</Text>
      <Text variant="cuerpoFuerte">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'flex-end' },
  close: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
  celebration: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  numbers: { flexDirection: 'row', gap: space.s },
  flex: { flex: 1, gap: space.xs },
  bordered: { borderWidth: 1, borderColor: colors.borde },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
});
