import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

export interface Option<T> {
  value: T;
  title: string;
  subtitle: string;
}

interface Props<T> {
  options: Option<T>[];
  selected: T;
  onSelect: (v: T) => void;
}

/** Single-choice cards with a radio dot, as in the survey screens. */
export function OptionList<T extends string>({ options, selected, onSelect }: Props<T>) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === selected;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(o.value)}
            style={[styles.option, on && styles.optionOn]}
          >
            <View style={[styles.dot, on && styles.dotOn]} />
            <View>
              <Text variant="cuerpoFuerte" color={on ? colors.sobrePrincipal : colors.texto}>{o.title}</Text>
              <Text variant="etiqueta" color={on ? colors.sobrePrincipal : colors.textoSecundario}>
                {o.subtitle}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.s },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.l,
    minHeight: 62,
    paddingHorizontal: space.l,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  optionOn: { backgroundColor: colors.principal, borderColor: colors.principal },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.textoSecundario },
  // Selected: a small dark dot, as in Figma.
  dotOn: { width: 8, height: 8, borderRadius: 4, borderWidth: 0, backgroundColor: colors.sobrePrincipal, marginHorizontal: 7 },
});
