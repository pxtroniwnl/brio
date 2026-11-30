import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import type { RoutineExercise } from '@/domain/types';
import { displayToKg, formatKg, getDisplayUnit, kgToDisplay } from '@/domain/workout';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { useRoutineDraft } from '@/features/routines/draft';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { getProfile } from '@/persistence/repos/profileRepo';
import { deleteRoutine, saveRoutine } from '@/persistence/repos/routineRepo';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { Header } from '@/ui/components/Header';
import { NumberField } from '@/ui/components/NumberField';
import { Screen } from '@/ui/components/Screen';
import { Stepper } from '@/ui/components/Stepper';
import { Text } from '@/ui/components/Text';
import { Appear } from '@/ui/motion/Appear';
import { PressableScale } from '@/ui/motion/PressableScale';
import { ReorderList } from '@/ui/motion/ReorderList';
import { toast } from '@/ui/motion/Toast';
import { colors, fonts, radius, space } from '@/ui/tokens';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const KG_PER_LB = 0.45359237;

/** Creates or edits a routine. The draft is loaded by openRoutineEditor; never reload it here. */
export default function EditRoutine() {
  const d = useRoutineDraft();
  const id = d.id;
  const [open, setOpen] = useState<number | null>(null);
  const weightStep = getProfile()?.unit === 'lb' ? 5 * KG_PER_LB : 2.5;

  const save = () => {
    const saved = saveRoutine({ id, name: d.name.trim() || 'Mi rutina', days: d.days, exercises: d.exercises });
    toast(id ? 'Rutina actualizada' : 'Rutina guardada');
    useRoutineDraft.getState().load(null);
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
          useRoutineDraft.getState().load(null);
          toast('Rutina eliminada');
          router.dismissTo('/routines');
        },
      },
    ]);
  const toggleDay = (day: number) => d.set({ days: d.days.includes(day) ? d.days.filter((x) => x !== day) : [...d.days, day].sort() });
  const update = (i: number, patch: Partial<RoutineExercise>) =>
    d.set({ exercises: d.exercises.map((e, j) => (j === i ? { ...e, ...patch } : e)) });

  const row = (e: RoutineExercise, i: number) => {
    const expanded = open === i;
    // [label, value, typed value → patch, min, max, decimals, suffix, minus, plus]
    const steppers: [string, number, (v: number) => Partial<RoutineExercise>, number, number, number, string, () => void, () => void][] = [
      [
        'Series',
        e.sets,
        (sets) => ({ sets }),
        1,
        20,
        0,
        '',
        () => update(i, { sets: Math.max(1, e.sets - 1) }),
        () => update(i, { sets: Math.min(20, e.sets + 1) }),
      ],
      [
        'Reps',
        e.reps,
        (reps) => ({ reps }),
        1,
        100,
        0,
        '',
        () => update(i, { reps: Math.max(1, e.reps - 1) }),
        () => update(i, { reps: Math.min(100, e.reps + 1) }),
      ],
      [
        'Peso',
        kgToDisplay(e.weightKg),
        (v) => ({ weightKg: displayToKg(v) }),
        0,
        1000,
        1,
        getDisplayUnit(),
        () => update(i, { weightKg: Math.max(0, Math.round((e.weightKg - weightStep) * 100) / 100) }),
        () => update(i, { weightKg: Math.round((e.weightKg + weightStep) * 100) / 100 }),
      ],
    ];
    return (
      <Animated.View layout={LinearTransition.springify().damping(18)} style={[styles.row, expanded && styles.rowOpen]}>
        <View style={styles.rowHead}>
          <PressableScale
            accessibilityRole="link"
            accessibilityLabel={`${exerciseName(e.exerciseId)}: ver cómo se hace`}
            onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: e.exerciseId, from: 'routine-view' } })}
          >
            <ExerciseThumb id={e.exerciseId} size={44} />
          </PressableScale>
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Cambiar series, reps y peso"
            onPress={() => setOpen(expanded ? null : i)}
            style={styles.flex}
          >
            <Text variant="cuerpoFuerte">{exerciseName(e.exerciseId)}</Text>
            <Text variant="etiqueta" color={expanded ? colors.principal : colors.textoSecundario}>
              {e.sets} series · {e.reps} reps · {formatKg(e.weightKg)}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Quitar ${exerciseName(e.exerciseId)}`}
            hitSlop={10}
            onPress={() => {
              setOpen(null);
              d.set({ exercises: d.exercises.filter((_, j) => j !== i) });
            }}
          >
            <Ionicons name="trash-outline" size={20} color={colors.coral} />
          </Pressable>
        </View>
        {expanded ? (
          <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(120)} style={styles.steppers}>
            {steppers.map(([label, value, patch, min, max, decimals, suffix, minus, plus]) => (
              <View key={label} style={styles.stepper}>
                <Text variant="etiqueta" color={colors.textoSecundario}>
                  {label}
                </Text>
                <NumberField
                  label={label}
                  size="tituloM"
                  value={value}
                  min={min}
                  max={max}
                  decimals={decimals}
                  suffix={suffix}
                  onChange={(v) => update(i, patch(v))}
                />
                <Stepper label={label} onMinus={minus} onPlus={plus} />
              </View>
            ))}
          </Animated.View>
        ) : null}
      </Animated.View>
    );
  };

  return (
    <Screen footer={<Button label={id ? 'Guardar cambios' : 'Guardar rutina'} icon="checkmark" onPress={save} />}>
      <Header title={id ? 'Editar rutina' : 'Nueva rutina'} />
      <Appear index={0}>
        <Text variant="etiqueta" color={colors.textoSecundario} style={styles.label}>
          Nombre
        </Text>
        <TextInput
          value={d.name}
          onChangeText={(name) => d.set({ name })}
          placeholder="Ej.: Pierna A"
          placeholderTextColor={colors.textoSecundario}
          style={styles.input}
          accessibilityLabel="Nombre de la rutina"
        />
      </Appear>
      <Appear index={1}>
        <Text variant="etiqueta" color={colors.textoSecundario} style={styles.label}>
          Días que la haces
        </Text>
        <View style={styles.days}>
          {WEEKDAYS.map((label, day) => (
            <Chip key={label} size={44} round label={label} selected={d.days.includes(day)} onPress={() => toggleDay(day)} />
          ))}
        </View>
      </Appear>
      <Appear index={2}>
        <Text variant="tituloM">Ejercicios</Text>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {d.exercises.length > 1
            ? 'Arrastra ⋮ para ordenar · toca uno para ajustar series y peso'
            : 'Toca un ejercicio para ajustar series y peso'}
        </Text>
      </Appear>
      {d.exercises.length ? (
        <ReorderList
          items={d.exercises}
          keyOf={(e, i) => `${e.exerciseId}-${i}`}
          rowHeight={76}
          renderItem={row}
          onReorder={(exercises) => {
            setOpen(null);
            d.set({ exercises });
          }}
        />
      ) : null}
      <PressableScale
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/exercise/pick', params: { for: 'routine' } })}
        style={styles.add}
      >
        <Ionicons name="add-circle" size={22} color={colors.principal} />
        <Text variant="cuerpoFuerte" color={colors.principal}>
          {d.exercises.length ? 'Agregar ejercicio' : 'Agregar tu primer ejercicio'}
        </Text>
      </PressableScale>
      {id ? (
        <Pressable accessibilityRole="button" onPress={remove} style={styles.delete}>
          <Ionicons name="trash-outline" size={18} color={colors.coral} />
          <Text variant="cuerpoFuerte" color={colors.coral}>
            Eliminar rutina
          </Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  label: { marginBottom: space.s },
  input: {
    height: 54,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: colors.principal,
    backgroundColor: colors.superficie,
    color: colors.texto,
    paddingHorizontal: space.l,
    fontFamily: fonts.semibold,
    fontSize: 16,
  },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  row: {
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
    padding: space.m,
    gap: space.m,
  },
  rowOpen: { borderColor: colors.principal },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  steppers: { flexDirection: 'row', justifyContent: 'space-between', gap: space.s },
  stepper: { flex: 1, alignItems: 'center', gap: 6, backgroundColor: colors.destacado, borderRadius: radius.s, paddingVertical: space.m },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    height: 58,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.principal,
  },
  delete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s, paddingVertical: space.l },
});
