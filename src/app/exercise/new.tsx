import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { useRoutineDraft } from '@/features/routines/draft';
import { useSession } from '@/features/session/store';
import { CATEGORIES, createExercise } from '@/persistence/repos/exerciseRepo';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, fonts, radius, space } from '@/ui/tokens';

/**
 * Custom exercise form (PRD: unlimited own exercises). No Figma frame; built with the
 * same components as "Editar rutina".
 */
export default function NewExercise() {
  const { for: target } = useLocalSearchParams<{ for?: 'routine' | 'session' }>();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Pierna');
  const [equipment, setEquipment] = useState('');
  const [steps, setSteps] = useState('');

  const save = () => {
    const bodyPart = CATEGORIES[category]?.[0] ?? 'otro';
    const id = createExercise({
      name: name.trim(),
      target: bodyPart,
      secondary: [],
      bodyPart,
      equipment: equipment.trim() || 'libre',
      steps: steps.split('\n').map((s) => s.trim()).filter(Boolean),
    });
    if (target === 'session') useSession.getState().addExercise(id);
    else useRoutineDraft.getState().add([id]);
    router.dismissTo(target === 'session' ? '/session/active' : '/routines/edit');
  };

  return (
    <Screen footer={<Button label="Crear ejercicio" disabled={!name.trim()} onPress={save} />}>
      <Header title="Tu propio ejercicio" />
      <Field label="Nombre" value={name} onChange={setName} placeholder="Remo en máquina" />
      <Text variant="etiqueta" color={colors.textoSecundario}>
        Zona
      </Text>
      <View style={styles.chips}>
        {Object.keys(CATEGORIES)
          .filter((c) => c !== 'Todos')
          .map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
          ))}
      </View>
      <Field label="Equipo" value={equipment} onChange={setEquipment} placeholder="máquina, mancuerna, barra…" />
      <Field label="Pasos (uno por línea, opcional)" value={steps} onChange={setSteps} placeholder="Siéntate con la espalda recta…" multiline />
    </Screen>
  );
}

function Field({ label, value, onChange, placeholder, multiline }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; multiline?: boolean }) {
  return (
    <View style={styles.field}>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textoSecundario}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline]}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  field: { gap: space.s },
  input: {
    minHeight: 52,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
    color: colors.texto,
    paddingHorizontal: space.l,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  multiline: { minHeight: 120, paddingTop: space.m, textAlignVertical: 'top' },
});
