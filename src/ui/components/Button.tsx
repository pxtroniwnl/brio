import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, touch } from '../tokens';
import { Text } from './Text';

interface Props {
  label: string;
  onPress: () => void;
  /** primary = yellow fill; outline = border only (Figma "Botón" variants); accent = yellow border. */
  variant?: 'primary' | 'outline' | 'accent';
  disabled?: boolean;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'primary', disabled, height = 56, style }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { height, borderRadius: height / 2 },
        primary
          ? { backgroundColor: colors.principal }
          : { borderWidth: 1.5, borderColor: variant === 'accent' ? colors.principal : colors.borde },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
        style,
      ]}
    >
      <Text variant="cuerpoFuerte" color={primary ? colors.sobrePrincipal : colors.texto}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: touch, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
});
