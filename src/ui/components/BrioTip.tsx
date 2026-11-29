import { StyleSheet } from 'react-native';

import { colors, space } from '../tokens';
import { BrioAvatar, type BrioMood } from './BrioAvatar';
import { Card } from './Card';
import { Text } from './Text';

/** Sky-blue card where Brio speaks (tips, reactions). */
export function BrioTip({ text, mood = 'conGanas', size = 52 }: { text: string; mood?: BrioMood; size?: number }) {
  return (
    <Card color={colors.cielo} style={styles.row}>
      <BrioAvatar size={size} mood={mood} />
      <Text variant="cuerpoFuerte" color={colors.sobreAcento} style={styles.text}>
        {text}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.l },
  text: { flex: 1 },
});
