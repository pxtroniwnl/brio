import { useEffect, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';

import { colors } from '../tokens';

const PALETTE = [colors.principal, colors.cielo, colors.coral, colors.texto];

/**
 * Falling confetti for milestone celebrations (PRD: only milestones get confetti).
 * shortcut: plain Animated pieces instead of a Lottie file; swap when the animation asset exists.
 */
export function Confetti({ pieces = 70, palette = PALETTE }: { pieces?: number; palette?: string[] }) {
  const { width, height } = Dimensions.get('window');
  const [progress] = useState(() => new Animated.Value(0));
  const [items] = useState(() =>
      Array.from({ length: pieces }, (_, i) => ({
        x: Math.random() * width,
        delay: Math.random() * 0.5,
        w: 6 + Math.random() * 10,
        h: 4 + Math.random() * 6,
        rotate: Math.random() * 360,
        color: palette[i % palette.length],
      })),
  );
  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 3500, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [progress]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {items.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: -20,
            width: p.w,
            height: p.h,
            borderRadius: 2,
            backgroundColor: p.color,
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-40 - p.delay * height, height * (0.6 + p.delay)],
                }),
              },
              { rotate: `${p.rotate}deg` },
            ],
          }}
        />
      ))}
    </View>
  );
}
