import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatVolume, MIN_SETS_FOR_VALID_WORKOUT, summarize } from '@/domain/workout';
import { getPreviousSameName, getSession } from '@/persistence/repos/sessionRepo';
import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const signed = (n: number, fmt: (v: number) => string) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt(Math.abs(n))}`;

export default function Summary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useMemo(() => {
    const session = getSession(Number(id));
    return session ? { session, sum: summarize(session, getPreviousSameName(session)) } : null;
  }, [id]);
  if (!data) return null;
  const { session, sum } = data;

  return (
    <Screen footer={<Button label="Guardar y salir" onPress={() => router.replace('/')} />}>
      <View style={styles.hero}>
        <BrioAvatar size={110} />
        <Text variant="tituloXL">¡Sesión terminada!</Text>
        <Text color={colors.textoSecundario} style={styles.center}>
          {session.name} en {sum.durationMin} min.
        </Text>
      </View>
      <View style={styles.row}>
        <Stat label="Volumen" value={formatVolume(sum.volumeKg)} />
        <Stat label="Series" value={String(sum.sets)} />
      </View>
      {!sum.valid ? (
        <Card color={colors.destacado}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Quedó guardado. Con menos de {MIN_SETS_FOR_VALID_WORKOUT} series no cuenta para tu racha.
          </Text>
        </Card>
      ) : null}
      {sum.vsPrevious ? (
        <Card>
          <Text variant="tituloM">Contra la vez pasada</Text>
          <Line label="Volumen" value={signed(sum.vsPrevious.volumeKg, formatVolume)} />
          <Line label="Duración" value={signed(sum.vsPrevious.durationMin, (v) => `${v} min`)} />
        </Card>
      ) : null}
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={styles.flex}>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {label}
      </Text>
      <Text variant="cifra">{value}</Text>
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
  hero: { alignItems: 'center', gap: space.s, paddingVertical: space.l },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: space.m },
  flex: { flex: 1 },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
});
