import { Text as RNText, type TextProps } from 'react-native';

import { colors, type as typeStyles } from '../tokens';

type Props = TextProps & {
  variant?: keyof typeof typeStyles;
  color?: string;
};

export function Text({ variant = 'cuerpo', color = colors.texto, style, ...rest }: Props) {
  return <RNText style={[typeStyles[variant], { color }, style]} {...rest} />;
}
