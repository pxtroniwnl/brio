import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '../tokens';

/**
 * Brio, the flame mascot.
 * shortcut: hand-drawn placeholder; swap for the asset exported from the Figma "Brio" frame.
 */
export function BrioAvatar({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 100 120" accessibilityLabel="Brio">
      <Path
        d="M50 4 C62 24 84 34 84 70 C84 96 68 114 50 114 C32 114 16 96 16 70 C16 48 30 40 34 22 C40 34 44 36 46 30 C48 22 46 14 50 4 Z"
        fill={colors.coral}
      />
      <Path
        d="M50 46 C58 58 70 64 70 84 C70 100 61 108 50 108 C39 108 30 100 30 84 C30 70 40 64 50 46 Z"
        fill={colors.principal}
      />
      <Circle cx="41" cy="80" r="4" fill={colors.sobreAcento} />
      <Circle cx="59" cy="80" r="4" fill={colors.sobreAcento} />
      <Ellipse cx="35" cy="90" rx="5" ry="3" fill={colors.coral} opacity={0.6} />
      <Ellipse cx="65" cy="90" rx="5" ry="3" fill={colors.coral} opacity={0.6} />
      <Path d="M44 92 Q50 98 56 92" stroke={colors.sobreAcento} strokeWidth={3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
