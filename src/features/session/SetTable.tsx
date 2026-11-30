import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition, useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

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
          <Animated.View
            key={i}
            entering={FadeInDown.springify().damping(16)}
            layout={LinearTransition.springify().damping(18)}
            style={[styles.row, done ? styles.doneRow : current ? styles.currentRow : styles.pendingRow]}
          >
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
              <CheckButton index={i} done={done} current={current} onPress={() => onToggle(i)} />
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

/** Check that pops with a spring and a firm tap when a set is marked done. */
function CheckButton({ index, done, current, onPress }: { index: number; done: boolean; current: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (done) scale.value = withSequence(withSpring(1.35, { damping: 6, stiffness: 400 }), withSpring(1, { damping: 10 }));
  }, [done, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={`Serie ${index + 1} lista`}
      hitSlop={8}
      onPress={() => {
        if (!done && Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
    >
      <Animated.View style={[styles.check, done ? styles.checkDone : current ? styles.checkCurrent : styles.checkPending, style]}>
        <Ionicons name="checkmark" size={18} color={done ? colors.sobrePrincipal : current ? colors.texto : colors.textoSecundario} />
      </Animated.View>
    </Pressable>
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
