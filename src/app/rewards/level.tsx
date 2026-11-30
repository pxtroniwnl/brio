import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { LEVELS } from '@/domain/rewards';
import { Badge } from '@/ui/components/Badge';
import { BrioAlive } from '@/ui/motion/BrioAlive';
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
      <Screen footer={<Button label="¡Vamos!" onPress={() => router.replace('/achievements')} />}>
        <View style={styles.hero}>
          <View style={styles.glow}>
            <Svg width={340} height={340} style={StyleSheet.absoluteFill}>
              <Defs>
                <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={colors.principal} stopOpacity={0.22} />
                  <Stop offset="1" stopColor={colors.principal} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={170} cy={170} r={170} fill="url(#glow)" />
            </Svg>
            <BrioAlive size={220} mood="orgulloso" cheer={1} />
          </View>
          <View style={styles.center}>
            <Badge label={`Nivel ${l.level}`} />
          </View>
          <Text variant="tituloXL" style={styles.center}>
            ¡Subiste a {l.name}!
          </Text>
          <Text color={colors.textoSecundario} style={styles.center}>
            Llevas {formatInt(l.from)} de llama. {l.news}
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
  glow: { width: 340, height: 340, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center', alignItems: 'center' },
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
