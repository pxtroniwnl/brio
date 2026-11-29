import { Image } from 'react-native';

/** Brio's four states from the Figma "Brio" component (PRD: Feliz, Con ganas, Orgulloso, Te extraña). */
export type BrioMood = 'feliz' | 'conGanas' | 'orgulloso' | 'teExtrana';

const SOURCES = {
  feliz: require('../../../assets/brio/feliz.png'),
  conGanas: require('../../../assets/brio/con-ganas.png'),
  orgulloso: require('../../../assets/brio/orgulloso.png'),
  teExtrana: require('../../../assets/brio/te-extrana.png'),
};

/** Width in points; height follows the artwork's aspect ratio. */
export function BrioAvatar({ size = 96, mood = 'feliz' }: { size?: number; mood?: BrioMood }) {
  return (
    <Image
      source={SOURCES[mood]}
      style={{ width: size, height: size * (648 / 509) }}
      resizeMode="contain"
      accessibilityLabel="Brio"
    />
  );
}
