import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { PressableScale } from '../motion/PressableScale';
import { colors, radius, space } from '../tokens';

interface Props {
  children: ReactNode;
  color?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  /** 1 px #303030 border, used by most dark cards. */
  bordered?: boolean;
}

export function Card({ children, color = colors.superficie, onPress, style, accessibilityLabel, bordered }: Props) {
  const cardStyle = [styles.card, { backgroundColor: color }, bordered && styles.bordered, style];
  if (!onPress) return <View style={cardStyle}>{children}</View>;
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} scaleTo={0.98} style={cardStyle}>
      {children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.l, padding: space.l, gap: space.s },
  bordered: { borderWidth: 1, borderColor: colors.borde },
});
