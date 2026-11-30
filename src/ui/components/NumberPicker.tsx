import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, space } from '../tokens';
import { Button } from './Button';
import { Chip } from './Chip';
import { NumberField } from './NumberField';
import { Stepper } from './Stepper';
import { Text } from './Text';

interface Props {
  visible: boolean;
  title: string;
  value: number;
  step: number;
  min?: number;
  max?: number;
  /** Decimals you can type (weights 1, reps 0). */
  decimals?: number;
  /** One-tap deltas: tapping one applies it and closes (PRD: change in ≤ 2 taps). */
  quick: number[];
  format: (v: number) => string;
  onSubmit: (v: number) => void;
  onClose: () => void;
}

/** Mount it per edit (give it a key): the draft starts from `value`. */
export function NumberPicker({
  visible,
  title,
  value,
  step,
  min = 0,
  max = Infinity,
  decimals = Number.isInteger(step) ? 0 : 1,
  quick,
  format,
  onSubmit,
  onClose,
}: Props) {
  const [draft, setDraft] = useState(value);
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 100) / 100));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar" />
      <View style={styles.sheet}>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {title}
        </Text>
        <View style={styles.row}>
          <View>
            <NumberField value={draft} onChange={setDraft} label={title} min={min} max={max} decimals={decimals} autoFocus />
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {format(draft)}
            </Text>
          </View>
          <Stepper label={title} onMinus={() => setDraft((d) => clamp(d - step))} onPlus={() => setDraft((d) => clamp(d + step))} />
        </View>
        <View style={styles.chips}>
          {quick.map((q) => (
            <Chip
              key={q}
              label={`${q > 0 ? '+' : ''}${String(q).replace('.', ',')}`}
              selected={false}
              onPress={() => onSubmit(clamp(value + q))}
            />
          ))}
        </View>
        <Button label="Listo" onPress={() => onSubmit(clamp(draft))} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: colors.superficie,
    borderTopLeftRadius: radius.l,
    borderTopRightRadius: radius.l,
    padding: space.xl,
    paddingBottom: space.xxl * 2,
    gap: space.l,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
});
