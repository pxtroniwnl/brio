import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { WorkoutSet } from '@/domain/types';
import { formatKg } from '@/domain/workout';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

interface Props {
  sets: WorkoutSet[];
  /** Set indexes that are personal records (coral badge, PRD). */
  records?: number[];
  onToggle: (i: number) => void;
  onEditWeight: (i: number) => void;
  onEditReps: (i: number) => void;
}

/**
 * Serie / Peso / Reps / Listo table from frame 3. Rows: done = dark fill + yellow check,
 * next pending = yellow row, later pending = outlined.
 */
export function SetTable({ sets, records = [], onToggle, onEditWeight, onEditReps }: Props) {
  const nextPending = sets.findIndex((s) => s.doneAt === null);
  return (
    <View style={styles.table}>
      <View style={styles.head}>
        <Head style={styles.colSet}>Serie</Head>
        <Head style={styles.colValue}>Peso</Head>
        <Head style={styles.colValue}>Reps</Head>
        <Head style={styles.colDone}>Listo</Head>
      </View>
      {sets.map((s, i) => {
        const done = s.doneAt !== null;
        const current = i === nextPending;
        const fg = current ? colors.sobrePrincipal : colors.texto;
        return (
          <View key={i} style={[styles.row, done ? styles.doneRow : current ? styles.currentRow : styles.pendingRow]}>
            <Text variant="cuerpoFuerte" style={styles.colSet} color={fg}>
              {i + 1}
            </Text>
            <Pressable
              style={styles.colValue}
              accessibilityRole="button"
              accessibilityLabel={`Cambiar peso de la serie ${i + 1}: ${formatKg(s.weightKg)}`}
              onPress={() => onEditWeight(i)}
              hitSlop={8}
            >
              <Text variant="tituloM" color={fg}>
                {formatKg(s.weightKg)}
              </Text>
            </Pressable>
            <Pressable
              style={[styles.colValue, styles.repsCell]}
              accessibilityRole="button"
              accessibilityLabel={`Cambiar reps de la serie ${i + 1}: ${s.reps}`}
              onPress={() => onEditReps(i)}
              hitSlop={8}
            >
              <Text variant="tituloM" color={fg}>
                {s.reps}
              </Text>
              {records.includes(i) ? <View style={styles.record} accessibilityLabel="Récord" /> : null}
            </Pressable>
            <View style={styles.colDone}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={`Serie ${i + 1} lista`}
                onPress={() => onToggle(i)}
                hitSlop={8}
                style={[styles.check, done ? styles.checkDone : current ? styles.checkCurrent : styles.checkPending]}
              >
                <Ionicons
                  name="checkmark"
                  size={18}
                  color={done ? colors.sobrePrincipal : current ? colors.texto : colors.textoSecundario}
                />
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
  table: { gap: space.s },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.m },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.m, minHeight: 50, borderRadius: radius.s },
  doneRow: { backgroundColor: colors.fondo },
  currentRow: { backgroundColor: colors.principal },
  pendingRow: { borderWidth: 1, borderColor: colors.borde },
  colSet: { width: 52 },
  colValue: { flex: 1, minHeight: 44, justifyContent: 'center' },
  repsCell: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 6 },
  record: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.coral },
  colDone: { width: 44, alignItems: 'flex-end' },
  check: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  checkDone: { backgroundColor: colors.principal },
  checkCurrent: { backgroundColor: colors.sobrePrincipal },
  checkPending: { borderWidth: 1.5, borderColor: colors.textoSecundario },
});
