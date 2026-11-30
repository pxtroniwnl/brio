import { router } from 'expo-router';

import type { Goal } from '@/domain/types';
import { OptionList } from '@/features/onboarding/OptionList';
import { StepLayout } from '@/features/onboarding/StepLayout';
import { useOnboarding } from '@/features/onboarding/store';

const OPTIONS = [
  { value: 'muscle', title: 'Ganar músculo', subtitle: 'Más volumen, de 8 a 12 reps' },
  { value: 'strength', title: 'Ganar fuerza', subtitle: 'Más peso, menos reps' },
  { value: 'fat_loss', title: 'Bajar grasa', subtitle: 'Entreno con descansos cortos' },
  { value: 'health', title: 'Salud y constancia', subtitle: 'Moverme y no dejarlo' },
] as const;

export default function GoalStep() {
  const { draft, update } = useOnboarding();
  return (
    <StepLayout
      step={3}
      segments={4}
      cheer={draft.goal}
      brio={{ kind: 'ask', text: 'Cuéntame qué buscas y te doy consejos a tu medida.' }}
      question="¿Cuál es tu objetivo principal?"
      onContinue={() => router.push('/onboarding/reminder')}
      onSkip={() => router.push('/onboarding/reminder')}
    >
      <OptionList<Goal> options={[...OPTIONS]} selected={draft.goal} onSelect={(goal) => update({ goal })} />
    </StepLayout>
  );
}
