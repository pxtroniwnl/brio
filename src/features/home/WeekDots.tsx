import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/ui/components/Text';
import { colors } from '@/ui/tokens';

const LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export function WeekDots({ trained, today }: { trained: Set<number>; today: number }) {
  return (
    <View style={styles.row}>
      {LABELS.map((label, d) => {
        const on = trained.has(d);
        return (
          <View key={label} style={styles.day} accessibilityLabel={`${label}: ${on ? 'entrenaste' : 'sin entreno'}`}>
            <Text variant="etiqueta" color={d === today ? colors.principal : colors.textoSecundario}>
              {label}
            </Text>
            <View
              style={[
                styles.dot,
                on && { backgroundColor: colors.principal },
                d === today && !on && { borderWidth: 2, borderColor: colors.principal },
              ]}
            >
              {on ? <Ionicons name="checkmark" size={18} color={colors.sobrePrincipal} /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 8 },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.fondo,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
