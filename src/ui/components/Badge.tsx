import { StyleSheet, View } from 'react-native';

import { colors } from '../tokens';
import { Text } from './Text';

/** Small pill ("Hoy", "Récord", "Nivel 3", "+2,5 kg") from the Figma "Insignia" component. */
export function Badge({ label, color = colors.principal, textColor = colors.sobreAcento }: { label: string; color?: string; textColor?: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text variant="etiqueta" color={textColor}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
});
