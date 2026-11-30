import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { colors } from '../tokens';
import { Text } from './Text';

interface Props {
  points: { t: number; v: number }[];
  /** Area fill and line colors (Progreso: sky fill + white line; Detalle: gray fill + yellow line). */
  fill: string;
  line: string;
  dot: string;
  height?: number;
  labels: string[];
  /** Optional confidence band drawn behind the line (e.g. body fat estimate ± 95 %). */
  band?: { t: number; low: number; high: number }[];
  /** Extra points drawn as dots only (e.g. measured values over an estimate line). */
  marks?: { t: number; v: number }[];
}

/** Filled line chart with three gridlines and an end dot, as in frames 4 and 4b. */
export function AreaChart({ points, fill, line, dot, height = 120, labels, band = [], marks = [] }: Props) {
  const [width, setWidth] = useState(0);
  const pad = 8;
  const vs = [...points.map((p) => p.v), ...band.flatMap((b) => [b.low, b.high]), ...marks.map((m) => m.v)];
  const min = Math.min(...vs) * 0.97;
  const max = Math.max(...vs) * 1.02;
  const ts = [...points, ...marks].map((p) => p.t);
  const t0 = Math.min(...ts);
  const t1 = Math.max(...ts);
  const x = (t: number) => pad + ((t - t0) / Math.max(1, t1 - t0)) * (width - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / Math.max(1e-6, max - min)) * (height - pad * 2);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.t)},${y(p.v)}`).join(' ');
  const last = points[points.length - 1];

  return (
    <View>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
        {width > 0 && points.length > 1 ? (
          <Svg width={width} height={height}>
            {[0.25, 0.5, 0.75].map((f) => (
              <Line key={f} x1={0} x2={width} y1={height * f} y2={height * f} stroke={colors.borde} strokeWidth={1} />
            ))}
            {band.length > 1 ? (
              <Path
                d={`${band.map((b, i) => `${i ? 'L' : 'M'}${x(b.t)},${y(b.high)}`).join(' ')} ${[...band].reverse().map((b) => `L${x(b.t)},${y(b.low)}`).join(' ')} Z`}
                fill={fill}
                opacity={0.35}
              />
            ) : null}
            {band.length ? null : <Path d={`${path} L${x(points[points.length - 1].t)},${height} L${x(points[0].t)},${height} Z`} fill={fill} />}
            <Path d={path} stroke={line} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
            <Circle cx={x(last.t)} cy={y(last.v)} r={5} fill={dot} />
            {marks.map((m) => (
              <Circle key={m.t} cx={x(m.t)} cy={y(m.v)} r={4.5} fill={colors.coral} stroke={colors.fondo} strokeWidth={1.5} />
            ))}
          </Svg>
        ) : (
          <View style={styles.empty}>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Necesitas al menos dos sesiones para ver la gráfica.
            </Text>
          </View>
        )}
      </View>
      <View style={styles.labels}>
        {labels.map((l, i) => (
          <Text key={`${l}-${i}`} variant="etiqueta" color={colors.textoSecundario}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
