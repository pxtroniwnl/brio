import { router } from 'expo-router';

import type { Experience } from '@/domain/types';
import { OptionList } from '@/features/onboarding/OptionList';
import { StepLayout } from '@/features/onboarding/StepLayout';
import { useOnboarding } from '@/features/onboarding/store';

const OPTIONS = [
  { value: 'starting', title: 'Estoy empezando', subtitle: 'Menos de 3 meses' },
  { value: 'some_base', title: 'Menos de 1 año', subtitle: 'Ya tengo algo de base' },
  { value: 'regular', title: 'Entre 1 y 3 años', subtitle: 'Entreno seguido' },
  { value: 'advanced', title: 'Más de 3 años', subtitle: 'Sé lo que hago' },
] as const;

export default function ExperienceStep() {
  const { draft, update } = useOnboarding();
  return (
    <StepLayout
      step={1}
      segments={4}
      brio={{ kind: 'greet', text: '¡Quiubo! Soy Brio. Te ayudo a no soltar el gym.' }}
      question="¿Cuánto llevas entrenando?"
      hint="Con esto ajusto los consejos y las rutinas que te sugiero."
      onContinue={() => router.push('/onboarding/days')}
      onSkip={() => router.push('/onboarding/days')}
    >
      <OptionList<Experience>
        options={[...OPTIONS]}
        selected={draft.experience}
        onSelect={(experience) => update({ experience })}
      />
    </StepLayout>
  );
}
