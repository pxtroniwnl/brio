import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LEVELS } from '@/domain/rewards';
import { Badge } from '@/ui/components/Badge';
import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Confetti } from '@/ui/components/Confetti';
import { formatInt } from '@/ui/components/LevelBar';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

/** Frame "7b · Subiste de nivel". */
export default function LevelUp() {
  const { level } = useLocalSearchParams<{ level: string }>();
  const l = LEVELS.find((x) => x.level === Number(level)) ?? LEVELS[0];
  return (
    <View style={styles.root}>
      <Screen footer={<Button label="¡Vamos!" onPress={() => router.replace('/')} />}>
        <View style={styles.hero}>
          <View style={styles.glow}>
            <BrioAvatar size={220} mood="orgulloso" />
          </View>
          <Badge label={`Nivel ${l.level}`} />
          <Text variant="tituloXL" style={styles.center}>
            ¡Subiste a {l.name}!
          </Text>
          <Text color={colors.textoSecundario} style={styles.center}>
            Llevas {formatInt(l.from)} de llama. Desbloqueaste: {l.unlock.toLowerCase()}.
          </Text>
          <View style={styles.unlock}>
            <Badge label="Nuevo" color={colors.cielo} />
            <Text variant="cuerpoFuerte">{l.unlock}</Text>
          </View>
        </View>
      </Screen>
      <Confetti palette={[colors.principal, colors.texto, colors.principal]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.fondo },
  hero: { alignItems: 'center', gap: space.l, paddingTop: space.xxl * 2 },
  glow: {
    width: 320,
    height: 320,
    borderRadius: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 227, 145, 0.08)',
  },
  center: { textAlign: 'center' },
  unlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    padding: space.m,
    paddingRight: space.l,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
});
