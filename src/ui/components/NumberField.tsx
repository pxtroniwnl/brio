import { useId, useState } from 'react';
import { InputAccessoryView, Keyboard, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, space, type } from '../tokens';
import { formatNumber, parseNumber } from './parse';
import { Text } from './Text';

interface Props {
  value: number;
  /** Called while typing with every valid (clamped) value, and on blur. */
  onChange: (v: number) => void;
  label: string;
  min?: number;
  max?: number;
  decimals?: number;
  suffix?: string;
  autoFocus?: boolean;
  size?: 'cifra' | 'tituloM';
}

/** A number you can type: shows the value, accepts comma or dot, clamps on the fly and restores invalid text on blur. */
export function NumberField({ value, onChange, label, min = 0, max = Infinity, decimals = 0, suffix, autoFocus, size = 'cifra' }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const doneId = useId();
  const limits = { min, max, decimals };
  const text = editing ?? formatNumber(value, decimals);
  // Width follows the digits so the suffix sits right after the number.
  const width = Math.max(2, text.length) * (size === 'cifra' ? 19 : 11) + 8;
  return (
    <View style={styles.row}>
      <TextInput
        accessibilityLabel={label}
        value={text}
        onFocus={() => setEditing(formatNumber(value, decimals))}
        onChangeText={(t) => {
          setEditing(t);
          const v = parseNumber(t, limits);
          if (v !== null) onChange(v);
        }}
        onBlur={() => setEditing(null)}
        keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
        returnKeyType="done"
        selectTextOnFocus
        autoFocus={autoFocus}
        inputAccessoryViewID={Platform.OS === 'ios' ? doneId : undefined}
        style={[type[size], styles.input, { width }]}
      />
      {suffix ? (
        <Text variant={size === 'cifra' ? 'cuerpoFuerte' : 'etiqueta'} color={colors.textoSecundario}>
          {suffix}
        </Text>
      ) : null}
      {Platform.OS === 'ios' ? (
        // Number pads have no return key on iOS: this bar closes the keyboard.
        <InputAccessoryView nativeID={doneId}>
          <View style={styles.bar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Listo" onPress={Keyboard.dismiss} hitSlop={8}>
              <Text variant="cuerpoFuerte" color={colors.principal}>
                Listo
              </Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  input: {
    color: colors.texto,
    paddingVertical: 0,
    paddingHorizontal: 2,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.borde,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  bar: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.l, paddingVertical: space.s, backgroundColor: colors.superficie, borderTopWidth: 1, borderTopColor: colors.borde },
});
