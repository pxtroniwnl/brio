import { StyleSheet, View } from 'react-native';

import { colors } from '../tokens';
import { Text } from './Text';

/** 1820 → "1.820" (Spanish thousands separator). */
export const formatInt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Figma "Barra de nivel": label, "current / next" and a yellow progress bar. */
export function LevelBar({ label, value, max }: { label: string; value: number; max: number | null }) {
  const pct = max ? Math.min(1, value / max) : 1;
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text variant="etiqueta">{label}</Text>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {formatInt(value)}
          {max ? ` / ${formatInt(max)}` : ''}
        </Text>
      </View>
      <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.fondo, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.principal },
});
