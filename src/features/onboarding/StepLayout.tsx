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
  /** Bars in the progress strip: Figma frames 1a–1d show 4, 1e shows 5. */
  segments: number;
  /** "greet" = bubble above a large Brio (1a); "ask" = small Brio beside the bubble (1b–1d). */
  brio?: { kind: 'greet' | 'ask'; text: string };
  question: string;
  hint?: string;
  children: ReactNode;
  cta?: string;
  canContinue?: boolean;
  onContinue: () => void;
  onSkip?: () => void;
}

/** Layout of the survey frames 1a–1e. */
export function StepLayout(p: Props) {
  return (
    <Screen footer={<Button label={p.cta ?? 'Continuar'} onPress={p.onContinue} disabled={p.canContinue === false} />}>
      <View style={styles.header}>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          Paso {p.step} de {TOTAL_STEPS}
        </Text>
        {p.onSkip ? (
          <Pressable accessibilityRole="button" onPress={p.onSkip} hitSlop={12}>
            <Text variant="cuerpoFuerte" color={colors.principal}>
              Saltar
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Segments count={p.segments} filled={p.segments === TOTAL_STEPS ? TOTAL_STEPS : p.step} />
      {p.brio?.kind === 'greet' ? (
        <View style={[styles.brioCard, styles.greet]}>
          <View style={styles.bubble}>
            <Text style={styles.center}>{p.brio.text}</Text>
          </View>
          <BrioAvatar size={70} />
        </View>
      ) : p.brio ? (
        <View style={[styles.brioCard, styles.ask]}>
          <BrioAvatar size={56} />
          <Text variant="cuerpoFuerte" color={colors.sobreAcento} style={styles.flex}>
            {p.brio.text}
          </Text>
        </View>
      ) : null}
      <Text variant="tituloXL">{p.question}</Text>
      {p.hint ? <Text color={colors.textoSecundario}>{p.hint}</Text> : null}
      {p.children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brioCard: { backgroundColor: colors.cielo, borderRadius: radius.l, padding: space.l },
  greet: { alignItems: 'center', gap: space.m, paddingTop: space.m },
  ask: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  bubble: {
    backgroundColor: colors.superficie,
    borderRadius: radius.m,
    paddingHorizontal: space.xl,
    paddingVertical: space.m,
    maxWidth: 272,
  },
});
