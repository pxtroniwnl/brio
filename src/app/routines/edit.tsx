import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';

import type { RoutineExercise } from '@/domain/types';
import { formatKg } from '@/domain/workout';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { useRoutineDraft } from '@/features/routines/draft';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { deleteRoutine, getRoutine, saveRoutine } from '@/persistence/repos/routineRepo';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { DraggableList } from '@/ui/components/DraggableList';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Stepper } from '@/ui/components/Stepper';
import { Text } from '@/ui/components/Text';
import { colors, fonts, radius, space } from '@/ui/tokens';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** Frame "5c · Editar rutina" (also creates new routines). */
export default function EditRoutine() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const d = useRoutineDraft();
  const [editing, setEditing] = useState<number | null>(null);
  useEffect(() => {
    useRoutineDraft.getState().load(id ? getRoutine(Number(id)) : null);
  }, [id]);

  const save = () => {
    const saved = saveRoutine({ id: d.id, name: d.name.trim() || 'Mi rutina', days: d.days, exercises: d.exercises });
    if (id) router.back();
    else router.replace({ pathname: '/routines/[id]', params: { id: String(saved) } });
  };
  const remove = () =>
    Alert.alert('¿Eliminar rutina?', 'Tus sesiones pasadas se quedan guardadas.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          deleteRoutine(Number(id));
          router.navigate('/routines');
        },
      },
    ]);
  const toggleDay = (day: number) => d.set({ days: d.days.includes(day) ? d.days.filter((x) => x !== day) : [...d.days, day].sort() });
  const updateExercise = (i: number, patch: Partial<RoutineExercise>) =>
    d.set({ exercises: d.exercises.map((e, j) => (j === i ? { ...e, ...patch } : e)) });

  return (
    <Screen>
      <Header
        title={id ? 'Editar rutina' : 'Nueva rutina'}
        right={
          <Pressable accessibilityRole="button" onPress={save} hitSlop={10}>
            <Text variant="cuerpoFuerte" color={colors.principal}>
              Guardar
            </Text>
          </Pressable>
        }
      />
      <Text variant="etiqueta" color={colors.textoSecundario}>
        Nombre
      </Text>
      <TextInput
        value={d.name}
        onChangeText={(name) => d.set({ name })}
        placeholder="Pierna A"
        placeholderTextColor={colors.textoSecundario}
        style={styles.input}
        accessibilityLabel="Nombre de la rutina"
      />
      <Text variant="etiqueta" color={colors.textoSecundario}>
        Días que la haces
      </Text>
      <View style={styles.days}>
        {WEEKDAYS.map((label, day) => (
          <Chip key={label} size={44} round label={label} selected={d.days.includes(day)} onPress={() => toggleDay(day)} />
        ))}
      </View>
      <Text variant="tituloM">Ejercicios · arrastra para ordenar</Text>
      <DraggableList
        items={d.exercises}
        keyOf={(e) => `${e.exerciseId}-${d.exercises.indexOf(e)}`}
        rowHeight={74}
        onReorder={(exercises) => d.set({ exercises })}
        renderItem={(e, i, handle) => (
          <View style={styles.row}>
            <View {...handle} style={styles.handle} accessibilityLabel="Arrastrar para ordenar">
              <MaterialCommunityIcons name="drag-vertical" size={22} color={colors.textoSecundario} />
            </View>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${exerciseName(e.exerciseId)}: ver cómo se hace`}
              onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: e.exerciseId } })}
            >
              <ExerciseThumb id={e.exerciseId} size={44} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityHint="Cambiar series, reps y peso" onPress={() => setEditing(i)} style={styles.flex}>
              <Text variant="cuerpoFuerte">{exerciseName(e.exerciseId)}</Text>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {e.sets} series · {e.reps} reps · {formatKg(e.weightKg)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Quitar ${exerciseName(e.exerciseId)}`}
              hitSlop={10}
              onPress={() => d.set({ exercises: d.exercises.filter((_, j) => j !== i) })}
            >
              <Ionicons name="trash-outline" size={20} color={colors.coral} />
            </Pressable>
          </View>
        )}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/exercise/pick', params: { for: 'routine' } })}
        style={styles.add}
      >
        <Ionicons name="add" size={20} color={colors.principal} />
        <Text variant="cuerpoFuerte" color={colors.principal}>
          Agregar ejercicio
        </Text>
      </Pressable>
      {id ? (
        <Pressable accessibilityRole="button" onPress={remove} style={styles.delete}>
          <Text variant="cuerpoFuerte" color={colors.coral}>
            Eliminar rutina
          </Text>
        </Pressable>
      ) : null}

      {editing !== null && d.exercises[editing] ? (
        <ExerciseSheet
          exercise={d.exercises[editing]}
          onChange={(patch) => updateExercise(editing, patch)}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </Screen>
  );
}

function ExerciseSheet({ exercise, onChange, onClose }: { exercise: RoutineExercise; onChange: (p: Partial<RoutineExercise>) => void; onClose: () => void }) {
  const rows: [string, string, () => void, () => void][] = [
    ['Series', String(exercise.sets), () => onChange({ sets: Math.max(1, exercise.sets - 1) }), () => onChange({ sets: exercise.sets + 1 })],
    ['Reps', String(exercise.reps), () => onChange({ reps: Math.max(1, exercise.reps - 1) }), () => onChange({ reps: exercise.reps + 1 })],
    ['Peso', formatKg(exercise.weightKg), () => onChange({ weightKg: Math.max(0, exercise.weightKg - 2.5) }), () => onChange({ weightKg: exercise.weightKg + 2.5 })],
  ];
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar" />
      <View style={styles.sheet}>
        <Text variant="tituloM">{exerciseName(exercise.exerciseId)}</Text>
        {rows.map(([label, value, minus, plus]) => (
          <View key={label} style={styles.sheetRow}>
            <View>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {label}
              </Text>
              <Text variant="cifra">{value}</Text>
            </View>
            <Stepper label={label} onMinus={minus} onPlus={plus} />
          </View>
        ))}
        <Button label="Listo" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 52,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: colors.principal,
    backgroundColor: colors.superficie,
    color: colors.texto,
    paddingHorizontal: space.l,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    height: 74,
    paddingHorizontal: space.l,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  handle: { paddingVertical: 8 },
  flex: { flex: 1, gap: 2 },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    height: 56,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.principal,
  },
  delete: { paddingVertical: space.xl },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: colors.superficie,
    borderTopLeftRadius: radius.l,
    borderTopRightRadius: radius.l,
    padding: space.xl,
    paddingBottom: space.xxl * 2,
    gap: space.l,
  },
  sheetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
