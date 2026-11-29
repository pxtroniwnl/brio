import { StyleSheet, View } from 'react-native';

import { AnimatedBar } from '../motion/AnimatedBar';
import { colors } from '../tokens';
import { Text } from './Text';

/** 1820 → "1.820" (Spanish thousands separator). */
export const formatInt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Level name, "current / next" and a bar that fills with a spring. */
export function LevelBar({ label, value, max }: { label: string; value: number; max: number | null }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text variant="etiqueta">{label}</Text>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {formatInt(value)}
          {max ? ` / ${formatInt(max)}` : ''}
        </Text>
      </View>
      <AnimatedBar progress={max ? value / max : 1} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
