import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import type { Experience, Goal, Profile, Sex } from '@/domain/types';
import { OptionList } from '@/features/onboarding/OptionList';
import { EXPERIENCE_LABEL, GOAL_LABEL } from '@/features/profile/labels';
import { rescheduleReminders } from '@/features/profile/reminders';
import { getProfile, saveProfile } from '@/persistence/repos/profileRepo';
import { setKv } from '@/persistence/repos/rewardsRepo';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { Header } from '@/ui/components/Header';
import { NumberField } from '@/ui/components/NumberField';
import { Screen } from '@/ui/components/Screen';
import { Stepper } from '@/ui/components/Stepper';
import { Text } from '@/ui/components/Text';
import { colors, fonts, radius, space } from '@/ui/tokens';

const KG_PER_LB = 0.45359237;

/** Edit everything from the survey (PRD story 1: "Todo se puede cambiar después en Perfil"). */
export default function EditProfile() {
  const [p, setP] = useState<Profile>(() => getProfile()!);
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const shown = Math.round((p.unit === 'kg' ? p.bodyWeightKg : p.bodyWeightKg / KG_PER_LB) * 10) / 10;
  const setWeight = (v: number) => set({ bodyWeightKg: Math.round((p.unit === 'kg' ? v : v * KG_PER_LB) * 10) / 10 });
  const save = () => {
    const before = getProfile()!;
    saveProfile({ ...p, name: p.name?.trim() || null });
    if (before.bodyWeightKg !== p.bodyWeightKg) setKv('lastWeightAt', Date.now());
    void rescheduleReminders();
    router.back();
  };

  return (
    <Screen footer={<Button label="Guardar" onPress={save} />}>
      <Header title="Tu perfil" />
      <Text variant="etiqueta" color={colors.textoSecundario}>
        Nombre
      </Text>
      <TextInput
        value={p.name ?? ''}
        onChangeText={(name) => set({ name })}
        placeholder="¿Cómo te digo?"
        placeholderTextColor={colors.textoSecundario}
        style={styles.input}
        accessibilityLabel="Nombre"
      />
      <Card bordered style={styles.row}>
        <View>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Peso corporal
          </Text>
          <NumberField label="Peso corporal" value={shown} min={30} max={660} decimals={1} suffix={p.unit} onChange={setWeight} />
        </View>
        <Stepper label="peso" onMinus={() => setWeight(shown - 1)} onPlus={() => setWeight(shown + 1)} />
      </Card>
      <Card bordered style={styles.row}>
        <View>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Edad
          </Text>
          <NumberField label="Edad" value={p.age} min={14} max={90} suffix="años" onChange={(age) => set({ age })} />
        </View>
        <Stepper label="edad" onMinus={() => set({ age: Math.max(14, p.age - 1) })} onPlus={() => set({ age: Math.min(90, p.age + 1) })} />
      </Card>
      <Card bordered style={styles.row}>
        <View>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Altura
          </Text>
          <NumberField
            label="Altura"
            value={p.heightCm ?? 170}
            min={120}
            max={230}
            suffix="cm"
            onChange={(heightCm) => set({ heightCm })}
          />
        </View>
        <Stepper
          label="altura"
          onMinus={() => set({ heightCm: Math.max(120, (p.heightCm ?? 170) - 1) })}
          onPlus={() => set({ heightCm: Math.min(230, (p.heightCm ?? 170) + 1) })}
        />
      </Card>
      <Card bordered>
        <Text variant="cuerpoFuerte">Sexo</Text>
        <View style={styles.chips}>
          {(['male', 'female', 'unspecified'] as Sex[]).map((s) => (
            <Chip
              key={s}
              label={{ male: 'Hombre', female: 'Mujer', unspecified: 'Prefiero no decir' }[s]}
              selected={p.sex === s}
              onPress={() => set({ sex: s })}
            />
          ))}
        </View>
      </Card>
      <Text variant="tituloM">Experiencia</Text>
      <OptionList<Experience>
        options={(Object.keys(EXPERIENCE_LABEL) as Experience[]).map((value) => ({ value, title: EXPERIENCE_LABEL[value], subtitle: '' }))}
        selected={p.experience}
        onSelect={(experience) => set({ experience })}
      />
      <Text variant="tituloM">Objetivo</Text>
      <OptionList<Goal>
        options={(Object.keys(GOAL_LABEL) as Goal[]).map((value) => ({ value, title: GOAL_LABEL[value], subtitle: '' }))}
        selected={p.goal}
        onSelect={(goal) => set({ goal })}
      />
    </Screen>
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
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
});
