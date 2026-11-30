import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '../tokens';

/** Soft fade from the background color at the edge of a scroll area, so content never cuts off sharply. */
export function EdgeFade({ edge, height = 32, color = colors.fondo }: { edge: 'top' | 'bottom'; height?: number; color?: string }) {
  const id = `fade-${edge}`;
  return (
    <View pointerEvents="none" style={[styles.wrap, { height }, edge === 'top' ? { top: 0 } : { bottom: 0 }]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1={edge === 'top' ? '0' : '1'} x2="0" y2={edge === 'top' ? '1' : '0'}>
            <Stop offset="0" stopColor={color} stopOpacity={1} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0 },
});
