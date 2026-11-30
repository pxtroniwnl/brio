import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { Text } from '../components/Text';
import type { type as typeStyles } from '../tokens';

interface Props {
  value: number;
  format?: (v: number) => string;
  variant?: keyof typeof typeStyles;
  color?: string;
  duration?: number;
}

/** A number that counts up to its value (volume, llama, records, 1RM). */
export function AnimatedNumber({ value, format = (v) => String(Math.round(v)), variant = 'cifra', color, duration = 900 }: Props) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const from = useRef(0);
  useEffect(() => {
    if (reduce) {
      from.current = value;
      return;
    }
    const start = from.current;
    const t0 = performance.now(); // monotonic: animations must not depend on the wall clock
    let frame = 0;
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(start + (value - start) * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
      else from.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reduce]);
  return (
    <Text variant={variant} color={color}>
      {format(reduce ? value : shown)}
    </Text>
  );
}
