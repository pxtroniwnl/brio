import { useState } from 'react';
import { Platform, StyleSheet, TextInput } from 'react-native';

import { colors, type } from '../tokens';
import { parseTime } from './parse';

/** A time you can type ("7:30", "1930", "6:30 pm"); invalid text goes back to the previous time on blur. */
export function TimeField({ value, onChange, format, label }: { value: string; onChange: (hhmm: string) => void; format: (hhmm: string) => string; label: string }) {
  const [editing, setEditing] = useState<string | null>(null);
  const commit = () => {
    const t = editing === null ? null : parseTime(editing);
    if (t) onChange(t);
    setEditing(null);
  };
  return (
    <TextInput
      accessibilityLabel={label}
      value={editing ?? format(value)}
      onFocus={() => setEditing(value)}
      onChangeText={setEditing}
      onBlur={commit}
      onSubmitEditing={commit}
      keyboardType="numbers-and-punctuation"
      returnKeyType="done"
      selectTextOnFocus
      style={[type.tituloXL, styles.input]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    color: colors.texto,
    textAlign: 'center',
    minWidth: 120,
    paddingVertical: 0,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.borde,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none', width: 150 } as object) : null),
  },
});
