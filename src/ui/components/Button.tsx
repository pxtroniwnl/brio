import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { PressableScale } from '../motion/PressableScale';
import { colors, touch } from '../tokens';
import { Text } from './Text';

interface Props {
  label: string;
  onPress: () => void;
  /** primary = yellow fill; outline = border only; accent = yellow border; dark = dark fill on light cards. */
  variant?: 'primary' | 'outline' | 'accent' | 'dark';
  icon?: ComponentProps<typeof Ionicons>['name'];
  disabled?: boolean;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'primary', icon, disabled, height = 56, style }: Props) {
  const fg = variant === 'primary' ? colors.sobrePrincipal : colors.texto;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.base,
        { height, borderRadius: height / 2 },
        variant === 'primary' && { backgroundColor: colors.principal },
        variant === 'dark' && { backgroundColor: colors.sobrePrincipal },
        (variant === 'outline' || variant === 'accent') && {
          borderWidth: 1.5,
          borderColor: variant === 'accent' ? colors.principal : colors.borde,
        },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
      <Text variant="cuerpoFuerte" color={fg}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: touch, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
});
