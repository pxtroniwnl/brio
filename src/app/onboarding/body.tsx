import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { WeightUnit } from '@/domain/types';
import { feetInches } from '@/features/body/format';
import { StepLayout } from '@/features/onboarding/StepLayout';
import { useOnboarding } from '@/features/onboarding/store';
import { setDisplayUnit } from '@/domain/workout';
import { enableReminders } from '@/features/profile/reminders';
import { saveProfile } from '@/persistence/repos/profileRepo';
import { setKv } from '@/persistence/repos/rewardsRepo';
import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { NumberField } from '@/ui/components/NumberField';
import { Stepper } from '@/ui/components/Stepper';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const KG_PER_LB = 0.45359237;
const toUnit = (kg: number, unit: WeightUnit) => Math.round((unit === 'kg' ? kg : kg / KG_PER_LB) * 10) / 10;
const toKg = (v: number, unit: WeightUnit) => Math.round((unit === 'kg' ? v : v * KG_PER_LB) * 10) / 10;

export default function BodyStep() {
  const { draft, update, sexChosen, chooseSex } = useOnboarding();
  const shown = toUnit(draft.bodyWeightKg, draft.unit);
  const setWeight = (v: number) => update({ bodyWeightKg: toKg(Math.min(Math.max(v, 30), 660), draft.unit) });

  return (
    <StepLayout
      step={5}
      segments={5}
      question="Cuéntanos de ti"
      hint="Con esto comparamos tu fuerza y calculamos tu IMC y % de grasa. Solo lo ves tú."
      cta="Terminar"
      canContinue={sexChosen}
      onContinue={() => {
        saveProfile(draft);
        setKv('installedAt', Date.now());
        setKv('lastWeightAt', Date.now());
        setDisplayUnit(draft.unit);
        void enableReminders(); // asks for notification permission once (gym reminders and rest alarm)
        useOnboarding.setState({ done: true });
        router.replace('/');
      }}
    >
      <Card bordered>
        <Text variant="cuerpoFuerte">Sexo</Text>
        <View style={styles.chips} accessibilityRole="radiogroup">
          <Chip label="Hombre" selected={sexChosen && draft.sex === 'male'} onPress={() => chooseSex('male')} />
          <Chip label="Mujer" selected={sexChosen && draft.sex === 'female'} onPress={() => chooseSex('female')} />
          <Chip label="Prefiero no decir" selected={sexChosen && draft.sex === 'unspecified'} onPress={() => chooseSex('unspecified')} />
        </View>
      </Card>
      <Card bordered style={styles.row}>
        <View>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Edad
          </Text>
          <NumberField label="Edad" value={draft.age} min={14} max={90} suffix="años" onChange={(age) => update({ age })} />
        </View>
        <Stepper
          label="edad"
          onMinus={() => update({ age: Math.max(14, draft.age - 1) })}
          onPlus={() => update({ age: Math.min(90, draft.age + 1) })}
        />
      </Card>
      <Card bordered style={styles.row}>
        <View>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Altura
          </Text>
          <NumberField
            label="Altura"
            value={draft.heightCm ?? 170}
            min={120}
            max={230}
            suffix="cm"
            onChange={(heightCm) => update({ heightCm })}
          />
          {draft.unit === 'lb' ? (
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {feetInches(draft.heightCm ?? 170)}
            </Text>
          ) : null}
        </View>
        <Stepper
          label="altura"
          onMinus={() => update({ heightCm: Math.max(120, (draft.heightCm ?? 170) - 1) })}
          onPlus={() => update({ heightCm: Math.min(230, (draft.heightCm ?? 170) + 1) })}
        />
      </Card>
      <Card bordered style={styles.row}>
        <View style={styles.weight}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Peso corporal
          </Text>
          <NumberField label="Peso corporal" value={shown} min={30} max={660} decimals={1} suffix={draft.unit} onChange={setWeight} />
          <View style={styles.chips}>
            <Chip label="kg" selected={draft.unit === 'kg'} onPress={() => update({ unit: 'kg' })} />
            <Chip label="lb" selected={draft.unit === 'lb'} onPress={() => update({ unit: 'lb' })} />
          </View>
        </View>
        <Stepper label="peso" onMinus={() => setWeight(shown - 1)} onPlus={() => setWeight(shown + 1)} />
      </Card>
      <Card color={colors.cielo} style={styles.tip}>
        <BrioAvatar size={48} mood="conGanas" />
        <Text variant="cuerpoFuerte" color={colors.sobreAcento} style={styles.flex}>
          Con esto el mapa de fuerza es justo para ti. Puedes cambiarlo cuando quieras en Perfil.
        </Text>
      </Card>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: space.s },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weight: { gap: space.xs },
  tip: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flex: { flex: 1 },
});
