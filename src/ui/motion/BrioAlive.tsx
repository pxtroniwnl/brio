import { useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { BrioAvatar, type BrioMood } from '../components/BrioAvatar';

interface Props {
  size?: number;
  mood?: BrioMood;
  /** Change this value to make Brio jump (a set checked, a record, a level up). */
  cheer?: number | string;
}

/** Brio that breathes and sways while idle and jumps when `cheer` changes. */
export function BrioAlive({ size = 96, mood = 'feliz', cheer }: Props) {
  const reduce = useReducedMotion();
  const breathe = useSharedValue(1);
  const sway = useSharedValue(0);
  const jump = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    breathe.value = withRepeat(withTiming(1.045, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
    sway.value = withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduce, breathe, sway]);

  useEffect(() => {
    if (reduce || cheer === undefined) return;
    jump.value = withSequence(withTiming(-size * 0.18, { duration: 160 }), withSpring(0, { damping: 6, stiffness: 180 }));
  }, [cheer, reduce, size, jump]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: jump.value },
      { rotate: `${(sway.value - 0.5) * 6}deg` },
      { scaleY: breathe.value },
      { scaleX: 2 - breathe.value },
    ],
  }));
  return (
    <Animated.View style={style} key={mood}>
      <BrioAvatar size={size} mood={mood} />
    </Animated.View>
  );
}
