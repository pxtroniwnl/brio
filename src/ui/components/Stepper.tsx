import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, touch } from '../tokens';
import { Text } from './Text';

interface Props {
  label: string;
  onMinus: () => void;
  onPlus: () => void;
}

/** The "–" / "+" pair used by the survey's number fields. */
export function Stepper({ label, onMinus, onPlus }: Props) {
  return (
    <View style={styles.row}>
      <StepButton text="–" a11y={`Menos ${label}`} onPress={onMinus} />
      <StepButton text="+" a11y={`Más ${label}`} onPress={onPlus} />
    </View>
  );
}

export function StepButton({
  text,
  a11y,
  onPress,
  size = touch,
  round,
}: {
  text: string;
  a11y: string;
  onPress: () => void;
  size?: number;
  /** Circle on the page background (reminder time) instead of a filled square. */
  round?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { width: size, height: size }, round && { borderRadius: size / 2, backgroundColor: colors.fondo }, pressed && { opacity: 0.7 }]}
    >
      <Text variant="tituloL">{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  button: {
    width: touch,
    height: touch,
    borderRadius: radius.s,
    backgroundColor: colors.destacado,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
