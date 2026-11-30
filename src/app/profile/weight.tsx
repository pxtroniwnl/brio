import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { bmiCategory, estimateBodyFat } from '@/domain/bodyComposition';
import { weightTrend } from '@/domain/bodyWeight';
import type { Goal, Profile } from '@/domain/types';
import { formatKg } from '@/domain/workout';
import { currentFat } from '@/features/body/BodyCard';
import { type BodyEntryKind, BodyEntrySheet } from '@/features/body/BodyEntrySheet';
import { formatBmi, formatPct } from '@/features/body/format';
import { axisLabels, capitalize, shortDate } from '@/features/progress/format';
import { deleteBodyWeight, getProfile, listBodyWeights } from '@/persistence/repos/profileRepo';
import { AreaChart } from '@/ui/components/AreaChart';
import { BrioTip } from '@/ui/components/BrioTip';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { SectionHeader } from '@/ui/components/SectionHeader';
import { Text } from '@/ui/components/Text';
import { AnimatedNumber } from '@/ui/motion/AnimatedNumber';
import { Appear } from '@/ui/motion/Appear';
import { colors, radius, space } from '@/ui/tokens';

const DAY = 24 * 3600 * 1000;
const PERIODS = { Mes: 30, '3 meses': 91, Año: 365 } as const;
type Period = keyof typeof PERIODS;
type Metric = 'peso' | 'imc' | 'grasa';
type Entry = ReturnType<typeof listBodyWeights>[number];

const signed = (v: number, fmt: (x: number) => string) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${fmt(Math.abs(Math.round(v * 10) / 10))}`;

/** Brio's take on the weight trend, never judging: up or down is good or neutral depending on the goal. */
function comment(delta: number | null, goal: Goal | undefined): string {
  if (delta === null) return 'Registra tu peso cada semana a la misma hora y verás tu tendencia real.';
  if (Math.abs(delta) < 0.5) return 'Tu peso está estable. La constancia también es progreso.';
  if (delta < 0) return goal === 'fat_loss' ? 'Vas bajando, justo lo que buscas. ¡Bien!' : 'Bajaste un poco. Come suficiente para seguir rindiendo en el gym.';
  return goal === 'muscle' ? 'Vas subiendo, va con tu objetivo de ganar músculo.' : 'Subiste un poco. Lo importante es cómo te sientes y cómo rindes.';
}

/** Body composition: weight, BMI and body fat (measured or CUN-BAE estimate with its 95 % band). */
export default function BodyScreen() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [now, setNow] = useState(0);
  const [period, setPeriod] = useState<Period>('3 meses');
  const [metric, setMetric] = useState<Metric>('peso');
  const [sheet, setSheet] = useState<BodyEntryKind | null>(null);
  const reload = useCallback(() => {
    setEntries(listBodyWeights());
    setProfile(getProfile());
    setNow(Date.now());
  }, []);
  useFocusEffect(reload);

  const latest = entries[entries.length - 1];
  const trend = weightTrend(entries, now);
  const fat = currentFat(entries, profile, now);
  const see = profile ? estimateBodyFat({ sex: profile.sex, age: profile.age, bmi: 25 }).see : 4.66;
  const from = now - PERIODS[period] * DAY;
  const inRange = entries.filter((e) => e.recordedAt >= from);
  const series: Record<Metric, { t: number; v: number }[]> = {
    peso: inRange.map((e) => ({ t: e.recordedAt, v: e.kg })),
    imc: inRange.filter((e) => e.bmi !== null).map((e) => ({ t: e.recordedAt, v: e.bmi! })),
    grasa: inRange.filter((e) => e.fatEstPct !== null).map((e) => ({ t: e.recordedAt, v: e.fatEstPct! })),
  };
  const band = metric === 'grasa' ? series.grasa.map((p) => ({ t: p.t, low: p.v - 1.96 * see, high: p.v + 1.96 * see })) : [];
  const marks = metric === 'grasa' ? inRange.filter((e) => e.fatPct !== null).map((e) => ({ t: e.recordedAt, v: e.fatPct! })) : [];
  const chartPoints = series[metric].length > 1 ? series[metric] : metric === 'grasa' && marks.length > 1 ? marks : [];

  const remove = (e: Entry) =>
    Alert.alert('¿Borrar este registro?', `${formatKg(e.kg)} · ${shortDate(e.recordedAt)}`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => deleteBodyWeight(e.id) && reload() },
    ]);

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <Button label="Registrar peso" icon="scale-outline" style={styles.flex} onPress={() => setSheet('weight')} />
          <Button label="% grasa" icon="water-outline" variant="outline" onPress={() => setSheet('fat')} />
        </View>
      }
    >
      <Header title="Composición corporal" />

      <Appear index={0}>
        <Card color={colors.destacado} style={styles.hero}>
          <View style={styles.stat}>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Peso
            </Text>
            <AnimatedNumber value={latest?.kg ?? 0} format={(v) => formatKg(Math.round(v * 10) / 10)} variant="tituloL" />
            {trend?.last30 != null ? (
              <Text variant="pestana" color={colors.textoSecundario}>
                {signed(trend.last30, formatKg)} en 30 días
              </Text>
            ) : null}
          </View>
          {latest?.bmi ? (
            <View style={styles.stat}>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                IMC
              </Text>
              <Text variant="tituloL">{formatBmi(latest.bmi)}</Text>
              <Text variant="pestana" color={colors.textoSecundario}>
                {bmiCategory(latest.bmi)}
              </Text>
            </View>
          ) : null}
          {fat ? (
            <View style={styles.stat}>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {fat.kind === 'measured' ? 'Grasa medida' : 'Grasa ≈'}
              </Text>
              <Text variant="tituloL">{formatPct(fat.pct)}</Text>
              <Text variant="pestana" color={colors.textoSecundario}>
                {fat.kind === 'estimate' ? `95 %: ${Math.round(fat.low)}–${Math.round(fat.high)} %` : 'tu medición'}
              </Text>
            </View>
          ) : null}
        </Card>
      </Appear>

      {profile && !profile.heightCm ? (
        <Card color={colors.cielo} style={styles.notice} onPress={() => setSheet('height')} accessibilityLabel="Agregar altura">
          <Ionicons name="resize-outline" size={18} color={colors.sobreAcento} />
          <Text variant="cuerpoFuerte" color={colors.sobreAcento} style={styles.flex}>
            Agrega tu altura para calcular tu IMC y tu % de grasa
          </Text>
        </Card>
      ) : null}

      <Appear index={1}>
        <Card bordered>
          <View style={styles.toggles}>
            <Toggle options={{ peso: 'Peso', imc: 'IMC', grasa: '% grasa' }} value={metric} onChange={setMetric} />
            <Toggle options={{ Mes: 'Mes', '3 meses': '3 m', Año: 'Año' }} value={period} onChange={setPeriod} />
          </View>
          {chartPoints.length > 1 ? (
            <AreaChart points={chartPoints} band={chartPoints === series.grasa ? band : []} marks={marks} fill={colors.cielo} line={colors.texto} dot={colors.principal} labels={axisLabels(from, now)} />
          ) : (
            <Text color={colors.textoSecundario} style={styles.emptyChart}>
              {metric === 'peso' ? 'Registra tu peso al menos dos veces para ver la gráfica.' : profile?.heightCm ? 'Necesitas al menos dos registros para ver la gráfica.' : 'Agrega tu altura para ver esta gráfica.'}
            </Text>
          )}
          {metric === 'grasa' && chartPoints.length > 1 ? (
            <Text variant="pestana" color={colors.textoSecundario}>
              Línea: estimado · banda: rango del 95 % · puntos coral: tus mediciones
            </Text>
          ) : null}
        </Card>
      </Appear>

      <Appear index={2}>
        <BrioTip text={comment(trend?.last30 ?? trend?.total ?? null, profile?.goal)} mood="feliz" />
      </Appear>

      {metric === 'grasa' || fat?.kind === 'estimate' ? (
        <Appear index={3}>
          <Card bordered style={styles.info}>
            <Text variant="cuerpoFuerte">¿Cómo se estima tu % de grasa?</Text>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Con la ecuación CUN-BAE (Gómez-Ambrosi et al., Diabetes Care 2012), que usa tu IMC, edad y sexo. Se validó en 6.510 adultos de 18 a 80 años
              contra pletismografía y se equivoca en promedio ±{see.toString().replace('.', ',')} puntos; por eso mostramos un rango del 95 %.
            </Text>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Si entrenas fuerza y tienes mucho músculo, suele sobreestimar. Una medición tuya (báscula, pliegues o DEXA) reemplaza al estimado.
            </Text>
          </Card>
        </Appear>
      ) : null}

      {entries.length ? (
        <Appear index={4}>
          <SectionHeader title="Historial" />
          <View style={styles.list}>
            {[...entries].reverse().map((e, i, all) => {
              const prev = all[i + 1];
              return (
                <View key={e.id} style={styles.row}>
                  <View style={styles.flex}>
                    <Text variant="cuerpoFuerte">
                      {formatKg(e.kg)}
                      {e.bmi ? ` · IMC ${formatBmi(e.bmi)}` : ''}
                    </Text>
                    <Text variant="etiqueta" color={colors.textoSecundario}>
                      {capitalize(shortDate(e.recordedAt))}
                      {e.fatPct !== null ? ` · grasa ${formatPct(e.fatPct)} (medida)` : e.fatEstPct !== null ? ` · grasa ≈ ${formatPct(e.fatEstPct)}` : ''}
                    </Text>
                  </View>
                  {prev ? (
                    <Text variant="etiqueta" color={e.kg >= prev.kg ? colors.principal : colors.cielo}>
                      {signed(e.kg - prev.kg, formatKg)}
                    </Text>
                  ) : null}
                  {all.length > 1 ? (
                    <Pressable accessibilityRole="button" accessibilityLabel="Borrar registro" hitSlop={10} onPress={() => remove(e)}>
                      <Ionicons name="trash-outline" size={18} color={colors.textoSecundario} />
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        </Appear>
      ) : null}

      {sheet ? <BodyEntrySheet kind={sheet} onClose={() => setSheet(null)} onSaved={reload} /> : null}
    </Screen>
  );
}

function Toggle<T extends string>({ options, value, onChange }: { options: Record<T, string>; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.toggle}>
      {(Object.keys(options) as T[]).map((k) => (
        <Pressable key={k} accessibilityRole="radio" accessibilityState={{ selected: k === value }} onPress={() => onChange(k)} style={[styles.toggleItem, k === value && styles.toggleOn]}>
          <Text variant="etiqueta" color={k === value ? colors.sobrePrincipal : colors.texto}>
            {options[k]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { flexDirection: 'row', gap: space.s },
  hero: { flexDirection: 'row', gap: space.m },
  stat: { flex: 1, gap: 2 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  toggles: { flexDirection: 'row', justifyContent: 'space-between', gap: space.s, marginBottom: space.s, flexWrap: 'wrap' },
  toggle: { flexDirection: 'row', borderRadius: radius.pill, borderWidth: 1, borderColor: colors.borde, padding: 3 },
  toggleItem: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  toggleOn: { backgroundColor: colors.principal },
  emptyChart: { paddingVertical: space.xl, textAlign: 'center' },
  info: { gap: space.s },
  list: { borderRadius: radius.l, borderWidth: 1, borderColor: colors.borde, backgroundColor: colors.superficie, paddingHorizontal: space.l },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m, borderBottomWidth: 1, borderBottomColor: colors.borde },
});
