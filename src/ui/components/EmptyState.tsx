import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear } from '../motion/Appear';
import { BrioAlive } from '../motion/BrioAlive';
import { colors, space } from '../tokens';
import type { BrioMood } from './BrioAvatar';
import { Text } from './Text';

/** Empty screen or section: living Brio on a halo, a title, a line and the actions. */
export function EmptyState({ title, text, mood = 'feliz', children, size = 150 }: { title: string; text: string; mood?: BrioMood; children?: ReactNode; size?: number }) {
  return (
    <View style={styles.wrap}>
      <Appear index={0}>
        <View style={[styles.halo, { width: size * 1.55, height: size * 1.55, borderRadius: size }]}>
          <BrioAlive size={size} mood={mood} />
        </View>
      </Appear>
      <Appear index={1} style={styles.text}>
        <Text variant="tituloL" style={styles.center}>
          {title}
        </Text>
        <Text color={colors.textoSecundario} style={styles.center}>
          {text}
        </Text>
      </Appear>
      {children ? (
        <Appear index={2} style={styles.actions}>
          {children}
        </Appear>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.l, paddingVertical: space.l },
  halo: { backgroundColor: colors.superficie, alignItems: 'center', justifyContent: 'center' },
  text: { gap: space.s, paddingHorizontal: space.l },
  center: { textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: space.s },
});
