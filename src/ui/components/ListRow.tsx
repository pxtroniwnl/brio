import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '../motion/PressableScale';

import { colors, radius, space } from '../tokens';
import { Text } from './Text';

interface Props {
  title: string;
  subtitle?: string;
  /** Left element: initials tile, number tile, date tile or icon. */
  left?: ReactNode;
  /** Right text (value) shown before the chevron. */
  value?: string;
  valueColor?: string;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  highlighted?: boolean;
}

/** Bordered row card used by lists (routines, history, exercises) — Figma "Fila de lista". */
export function ListRow({ title, subtitle, left, value, valueColor, right, onPress, chevron = !!onPress, highlighted }: Props) {
  return (
    <PressableScale
      scaleTo={0.98}
      haptic={!!onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={[styles.row, highlighted && { borderColor: colors.principal }]}
    >
      {left}
      <View style={styles.text}>
        <Text variant="cuerpoFuerte">{title}</Text>
        {subtitle ? (
          <Text variant="etiqueta" color={colors.textoSecundario}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="cuerpoFuerte" color={valueColor ?? colors.textoSecundario}>
          {value}
        </Text>
      ) : null}
      {right}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={colors.textoSecundario} /> : null}
    </PressableScale>
  );
}

/** Colored square with short text (initials, number, date) at the left of a row. */
export function Tile({ label, color, size = 44 }: { label: string; color: string; size?: number }) {
  return (
    <View style={[styles.tile, { backgroundColor: color, width: size, height: size }]}>
      <Text variant="etiqueta" color={colors.sobreAcento} style={styles.center}>
        {label}
      </Text>
    </View>
  );
}

/** Cycles yellow, coral, sky like the Figma lists. */
export const tileColor = (i: number) => [colors.principal, colors.cielo, colors.coral][i % 3];

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    padding: space.l,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  text: { flex: 1, gap: 2 },
  tile: { borderRadius: radius.s, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
