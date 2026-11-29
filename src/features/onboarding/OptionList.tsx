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
            style={[styles.option, on && { borderColor: colors.principal }]}
          >
            <View style={[styles.dot, on && styles.dotOn]} />
            <View>
              <Text variant="cuerpoFuerte">{o.title}</Text>
              <Text variant="etiqueta" color={colors.textoSecundario}>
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
    borderWidth: 1.5,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.borde },
  dotOn: { borderColor: colors.principal, backgroundColor: colors.principal },
});
