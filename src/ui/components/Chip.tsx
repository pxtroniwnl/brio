import { StyleSheet } from 'react-native';

import { PressableScale } from '../motion/PressableScale';

import { colors, radius } from '../tokens';
import { Text } from './Text';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Fixed square size (survey day chips); omitted = pill sized to the label. */
  size?: number;
  round?: boolean;
}

export function Chip({ label, selected, onPress, size, round }: Props) {
  return (
    <PressableScale
      scaleTo={0.9}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      hitSlop={6}
      style={[
        styles.chip,
        size ? { width: size, height: size, paddingHorizontal: 0, paddingVertical: 0, alignItems: 'center', justifyContent: 'center', borderRadius: round ? size / 2 : radius.m } : null,
        selected
          ? { backgroundColor: colors.principal, borderColor: colors.principal }
          : { borderColor: colors.borde, backgroundColor: colors.superficie },
      ]}
    >
      <Text variant={size ? (size >= 60 ? 'tituloL' : 'cuerpoFuerte') : 'etiqueta'} color={selected ? colors.sobrePrincipal : colors.texto}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
});
