import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { StepLayout } from '@/features/onboarding/StepLayout';
import { useOnboarding } from '@/features/onboarding/store';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const DAYS = [2, 3, 4, 5, 6];

export default function DaysStep() {
  const { draft, update } = useOnboarding();
  return (
    <StepLayout
      step={2}
      segments={4}
      brio={{ kind: 'ask', text: 'Con constancia se gana más que con fuerza.' }}
      question="¿Cuántos días a la semana quieres entrenar?"
      hint="Lo uso para tu racha semanal. Puedes cambiarlo después."
      onContinue={() => router.push('/onboarding/goal')}
      onSkip={() => router.push('/onboarding/goal')}
    >
      <View style={styles.row} accessibilityRole="radiogroup">
        {DAYS.map((d) => (
          <Chip key={d} size={64} label={String(d)} selected={draft.weeklyGoal === d} onPress={() => update({ weeklyGoal: d })} />
        ))}
      </View>
      <Card>
        <Text variant="cuerpoFuerte">Tu meta: {draft.weeklyGoal} entrenos por semana</Text>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          Si cumples, tu racha sube. Los días de descanso no la rompen.
        </Text>
      </Card>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.s, justifyContent: 'space-between' },
});
