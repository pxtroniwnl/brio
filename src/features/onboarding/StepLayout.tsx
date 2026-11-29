import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Screen } from '@/ui/components/Screen';
import { Segments } from '@/ui/components/Segments';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

export const TOTAL_STEPS = 5;

interface Props {
  step: number;
  /** Brio's speech bubble; omitted on the "Tu cuerpo" step, as in Figma. */
  bubble?: string;
  question: string;
  hint: string;
  children: ReactNode;
  cta?: string;
  canContinue?: boolean;
  onContinue: () => void;
  onSkip?: () => void;
}

export function StepLayout({ step, bubble, question, hint, children, cta = 'Continuar', canContinue = true, onContinue, onSkip }: Props) {
  return (
    <Screen footer={<Button label={cta} onPress={onContinue} disabled={!canContinue} />}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={() => router.back()} hitSlop={12}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            ‹ Paso {step} de {TOTAL_STEPS}
          </Text>
        </Pressable>
        {onSkip ? (
          <Pressable accessibilityRole="button" onPress={onSkip} hitSlop={12}>
            <Text variant="cuerpoFuerte" color={colors.textoSecundario}>
              Saltar
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Segments count={TOTAL_STEPS} filled={step} />
      {bubble ? (
        <View style={styles.brio}>
          <View style={styles.bubble}>
            <Text>{bubble}</Text>
          </View>
          <BrioAvatar size={88} />
        </View>
      ) : null}
      <Text variant={bubble ? 'tituloL' : 'tituloXL'}>{question}</Text>
      <Text color={colors.textoSecundario}>{hint}</Text>
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brio: { alignItems: 'center', gap: space.s },
  bubble: {
    backgroundColor: colors.superficie,
    borderRadius: radius.m,
    paddingHorizontal: space.l,
    paddingVertical: space.m,
    maxWidth: 280,
  },
});
