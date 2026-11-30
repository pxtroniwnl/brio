import { Pressable, StyleSheet, View } from 'react-native';

import { colors, space } from '../tokens';
import { Text } from './Text';

/** Section title with an optional link on the right ("Ver todo"). */
export function SectionHeader({ title, link, onPress }: { title: string; link?: string; onPress?: () => void }) {
  return (
    <View style={styles.row}>
      <Text variant="tituloM">{title}</Text>
      {link && onPress ? (
        <Pressable accessibilityRole="link" hitSlop={8} onPress={onPress}>
          <Text variant="cuerpoFuerte" color={colors.principal}>
            {link}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.m },
});
