import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Polygon, Rect } from 'react-native-svg';

import { colors } from '../tokens';
import { Text } from './Text';

/** Level colors from the PRD map table (index = level 0–4). */
export const LEVEL_COLORS = ['#333333', colors.cielo, colors.principal, '#FF9F5A', colors.coral];

export interface MuscleFill {
  color: string;
  /** 0.4 for muscles not trained in 4+ weeks (PRD "Atenuado"). */
  opacity: number;
}

type Shape =
  | { k: 'rect'; x: number; y: number; w: number; h: number; r?: number }
  | { k: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { k: 'poly'; points: string };

const mirror = (s: Shape): Shape =>
  s.k === 'rect'
    ? { ...s, x: 120 - s.x - s.w }
    : s.k === 'ellipse'
      ? { ...s, cx: 120 - s.cx }
      : { ...s, points: s.points.split(' ').map((p) => { const [x, y] = p.split(',').map(Number); return `${120 - x},${y}`; }).join(' ') };
const pair = (s: Shape): Shape[] => [s, mirror(s)];

/** Stylized figure (viewBox 120 × 250) from the Figma "Mapa de fuerza" frame. */
const FRONT: Record<string, Shape[]> = {
  hombros: pair({ k: 'rect', x: 22, y: 40, w: 16, h: 24, r: 8 }),
  pecho: pair({ k: 'rect', x: 39, y: 38, w: 20, h: 24, r: 5 }),
  abdomen: [0, 1, 2].flatMap((r) => pair({ k: 'rect', x: 45, y: 64 + r * 12.5, w: 14, h: 11, r: 3 })),
  oblicuos: pair({ k: 'rect', x: 38, y: 64, w: 6, h: 36, r: 3 }),
  biceps: pair({ k: 'rect', x: 21, y: 66, w: 12, h: 30, r: 6 }),
  antebrazos: pair({ k: 'rect', x: 19, y: 99, w: 11, h: 31, r: 5 }),
  cuadriceps: pair({ k: 'rect', x: 40, y: 104, w: 18, h: 66, r: 8 }),
  pantorrillas: pair({ k: 'rect', x: 43, y: 178, w: 13, h: 52, r: 6 }),
};
const BACK: Record<string, Shape[]> = {
  trapecios: [{ k: 'poly', points: '60,32 84,44 60,70 36,44' }],
  hombros: pair({ k: 'rect', x: 22, y: 40, w: 16, h: 24, r: 8 }),
  espalda: pair({ k: 'poly', points: '39,47 58,72 58,96 43,96 37,62' }),
  triceps: pair({ k: 'rect', x: 21, y: 66, w: 12, h: 30, r: 6 }),
  antebrazos: pair({ k: 'rect', x: 19, y: 99, w: 11, h: 31, r: 5 }),
  lumbares: [{ k: 'rect', x: 50, y: 84, w: 20, h: 16, r: 4 }],
  gluteos: pair({ k: 'rect', x: 40, y: 102, w: 19, h: 22, r: 9 }),
  isquios: pair({ k: 'rect', x: 40, y: 127, w: 18, h: 45, r: 8 }),
  pantorrillas: pair({ k: 'rect', x: 43, y: 178, w: 13, h: 52, r: 6 }),
};
const SKIN = '#2A2A2A';

function ShapeEl({ s, fill, opacity, onPress }: { s: Shape; fill: string; opacity: number; onPress?: () => void }) {
  const common = { fill, opacity, stroke: colors.fondo, strokeWidth: 1.5, onPress };
  if (s.k === 'rect') return <Rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 0} {...common} />;
  if (s.k === 'ellipse') return <Ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} {...common} />;
  return <Polygon points={s.points} {...common} />;
}

function Figure({ shapes, fills, onPress, height }: { shapes: Record<string, Shape[]>; fills: Record<string, MuscleFill>; onPress?: (m: string) => void; height: number }) {
  return (
    <Svg width={height * 0.48} height={height} viewBox="0 0 120 250">
      <Circle cx={60} cy={16} r={13} fill={SKIN} />
      <Rect x={54} y={28} width={12} height={9} fill={SKIN} />
      <G>
        {Object.entries(shapes).flatMap(([muscle, list]) =>
          list.map((s, i) => (
            <ShapeEl key={`${muscle}${i}`} s={s} fill={fills[muscle]?.color ?? LEVEL_COLORS[0]} opacity={fills[muscle]?.opacity ?? 1} onPress={onPress ? () => onPress(muscle) : undefined} />
          )),
        )}
      </G>
      {[24, 96].map((cx) => (
        <Circle key={cx} cx={cx} cy={137} r={5} fill={SKIN} />
      ))}
      {[49, 71].map((cx) => (
        <Ellipse key={cx} cx={cx} cy={237} rx={7} ry={4} fill={SKIN} />
      ))}
    </Svg>
  );
}

/** Front and back figures colored per muscle; tapping a muscle calls `onPress`. */
export function BodyMap({ fills, onPress, height = 300, labels = true }: { fills: Record<string, MuscleFill>; onPress?: (m: string) => void; height?: number; labels?: boolean }) {
  return (
    <View style={styles.row}>
      <View style={styles.side}>
        <Figure shapes={FRONT} fills={fills} onPress={onPress} height={height} />
        {labels ? <Text color={colors.textoSecundario}>Frente</Text> : null}
      </View>
      {labels ? (
        <View style={styles.side}>
          <Figure shapes={BACK} fills={fills} onPress={onPress} height={height} />
          <Text color={colors.textoSecundario}>Espalda</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Only the figure that shows `muscle` (front unless it is a back muscle). */
export function SingleFigure({ muscle, color, height = 240 }: { muscle: string; color: string; height?: number }) {
  const back = !(muscle in FRONT);
  const fills = Object.fromEntries(Object.keys(back ? BACK : FRONT).map((m) => [m, { color: m === muscle ? color : SKIN, opacity: 1 }]));
  return <Figure shapes={back ? BACK : FRONT} fills={fills} height={height} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-around' },
  side: { alignItems: 'center', gap: 8 },
});
