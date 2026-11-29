import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { WorkoutSet } from '@/domain/types';
import { formatKg } from '@/domain/workout';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

interface Props {
  sets: WorkoutSet[];
  onToggle: (i: number) => void;
  onEditWeight: (i: number) => void;
  onEditReps: (i: number) => void;
}

export function SetTable({ sets, onToggle, onEditWeight, onEditReps }: Props) {
  return (
    <View>
      <View style={styles.row}>
        <Head style={styles.colSet}>Serie</Head>
        <Head style={styles.colValue}>Peso</Head>
        <Head style={styles.colValue}>Reps</Head>
        <Head style={styles.colDone}>Listo</Head>
      </View>
      {sets.map((s, i) => {
        const done = s.doneAt !== null;
        return (
          <View key={i} style={[styles.row, styles.setRow, done && styles.doneRow]}>
            <Text variant="cuerpoFuerte" style={styles.colSet} color={colors.textoSecundario}>
              {i + 1}
            </Text>
            <Pressable
              style={styles.colValue}
              accessibilityRole="button"
              accessibilityLabel={`Cambiar peso de la serie ${i + 1}: ${formatKg(s.weightKg)}`}
              onPress={() => onEditWeight(i)}
              hitSlop={8}
            >
              <Text variant="tituloM">{formatKg(s.weightKg)}</Text>
            </Pressable>
            <Pressable
              style={styles.colValue}
              accessibilityRole="button"
              accessibilityLabel={`Cambiar reps de la serie ${i + 1}: ${s.reps}`}
              onPress={() => onEditReps(i)}
              hitSlop={8}
            >
              <Text variant="tituloM">{s.reps}</Text>
            </Pressable>
            <View style={styles.colDone}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={`Serie ${i + 1} lista`}
                onPress={() => onToggle(i)}
                hitSlop={8}
                style={[styles.check, done && styles.checkOn]}
              >
                <Ionicons name="checkmark" size={18} color={done ? colors.sobrePrincipal : colors.textoSecundario} />
              </Pressable>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function Head({ children, style }: { children: string; style: object }) {
  return (
    <Text variant="etiqueta" color={colors.textoSecundario} style={style}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.m },
  setRow: { minHeight: 48, borderRadius: radius.s, marginTop: space.s, backgroundColor: colors.destacado },
  doneRow: { opacity: 0.6 },
  colSet: { width: 52 },
  colValue: { flex: 1, minHeight: 44, justifyContent: 'center' },
  colDone: { width: 44, alignItems: 'flex-end' },
  check: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.borde,
  },
  checkOn: { backgroundColor: colors.principal, borderColor: colors.principal },
});
