import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { getExerciseMedia } from '@/persistence/repos/exerciseRepo';
import { colors } from '@/ui/tokens';

/**
 * Card background made of an exercise photo with a dark gradient so text stays readable.
 * Uses the bundled thumbnail until the full photo is cached; plain surface when there is no photo.
 */
export function ExercisePhoto({ id, children, style, fade = colors.destacado }: { id: string | null; children: ReactNode; style?: StyleProp<ViewStyle>; fade?: string }) {
  const media = id ? getExerciseMedia(id) : null;
  return (
    <View style={[styles.wrap, { backgroundColor: fade }, style]}>
      {media ? (
        <>
          <Image source={{ uri: media.frames[1] }} placeholder={media.thumb} placeholderContentFit="cover" cachePolicy="disk" contentFit="cover" transition={300} style={StyleSheet.absoluteFill} />
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={fade} stopOpacity={0.35} />
                <Stop offset="0.55" stopColor={fade} stopOpacity={0.85} />
                <Stop offset="1" stopColor={fade} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#fade)" />
          </Svg>
        </>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden' },
});
