import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { colors, radius, space } from '../tokens';
import { Text } from './Text';

/** Brio's speech bubble, with a tail pointing left at Brio. Re-animates when the text changes. */
export function SpeechBubble({ text, color = colors.cielo }: { text: string; color?: string }) {
  return (
    <Animated.View key={text} entering={ZoomIn.springify().damping(14)} style={styles.wrap}>
      <View style={[styles.tail, { borderRightColor: color }]} />
      <View style={[styles.bubble, { backgroundColor: color }]}>
        <Text variant="cuerpoFuerte" color={colors.sobreAcento}>
          {text}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  tail: { width: 0, height: 0, borderTopWidth: 8, borderBottomWidth: 8, borderRightWidth: 10, borderTopColor: 'transparent', borderBottomColor: 'transparent' },
  bubble: { flex: 1, borderRadius: radius.m, paddingHorizontal: space.m, paddingVertical: space.m },
});
