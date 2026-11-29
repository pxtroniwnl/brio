import { Pressable, StyleSheet } from 'react-native';

import { colors, radius } from '../tokens';
import { Text } from './Text';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      hitSlop={6}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: colors.principal, borderColor: colors.principal }
          : { borderColor: colors.borde },
      ]}
    >
      <Text variant="etiqueta" color={selected ? colors.sobrePrincipal : colors.texto}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
});
