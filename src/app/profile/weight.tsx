import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { type WeightEntry, weightTrend } from '@/domain/bodyWeight';
import type { Goal } from '@/domain/types';
import { formatKg } from '@/domain/workout';
import { rescheduleReminders } from '@/features/profile/reminders';
import { axisLabels, capitalize, shortDate } from '@/features/progress/format';
import { addBodyWeight, deleteBodyWeight, getProfile, listBodyWeights } from '@/persistence/repos/profileRepo';
import { setKv } from '@/persistence/repos/rewardsRepo';
import { AreaChart } from '@/ui/components/AreaChart';
import { BrioTip } from '@/ui/components/BrioTip';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { EmptyState } from '@/ui/components/EmptyState';
import { Header } from '@/ui/components/Header';
import { NumberPicker } from '@/ui/components/NumberPicker';
import { Screen } from '@/ui/components/Screen';
import { SectionHeader } from '@/ui/components/SectionHeader';
import { Text } from '@/ui/components/Text';
import { AnimatedNumber } from '@/ui/motion/AnimatedNumber';
import { Appear } from '@/ui/motion/Appear';
import { toast } from '@/ui/motion/Toast';
import { colors, radius, space } from '@/ui/tokens';

const DAY = 24 * 3600 * 1000;
const PERIODS = { Mes: 30, '3 meses': 91, Año: 365 } as const;
type Period = keyof typeof PERIODS;

const signed = (kg: number) => `${kg > 0 ? '+' : kg < 0 ? '−' : '±'}${formatKg(Math.abs(Math.round(kg * 10) / 10))}`;

/** Brio's take on the trend, never judging: up or down is good or neutral depending on the goal. */
function comment(delta: number | null, goal: Goal | undefined): string {
  if (delta === null) return 'Registra tu peso cada semana a la misma hora y verás tu tendencia real.';
  if (Math.abs(delta) < 0.5) return 'Tu peso está estable. La constancia también es progreso.';
  if (delta < 0)
    return goal === 'fat_loss'
      ? 'Vas bajando, justo lo que buscas. ¡Bien!'
      : 'Bajaste un poco. Come suficiente para seguir rindiendo en el gym.';
  return goal === 'muscle'
    ? 'Vas subiendo, va con tu objetivo de ganar músculo.'
    : 'Subiste un poco. Lo importante es cómo te sientes y cómo rindes.';
}

/** Body weight log: register, chart and history. The latest entry feeds the strength map. */
export default function BodyWeightScreen() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [now, setNow] = useState(0);
  const [period, setPeriod] = useState<Period>('3 meses');
  const [adding, setAdding] = useState(false);
  const reload = useCallback(() => {
    setEntries(listBodyWeights());
    setNow(Date.now());
  }, []);
  useFocusEffect(reload);
  const goal = getProfile()?.goal;
  const trend = weightTrend(entries, now);
  const from = now - PERIODS[period] * DAY;
  const points = entries.filter((e) => e.recordedAt >= from).map((e) => ({ t: e.recordedAt, v: e.kg }));

  const save = (kg: number) => {
    addBodyWeight(Math.round(kg * 10) / 10);
    setKv('lastWeightAt', Date.now());
    void rescheduleReminders();
    toast('Peso registrado');
    setAdding(false);
    reload();
  };
  const remove = (e: WeightEntry) =>
    Alert.alert('¿Borrar este registro?', `${formatKg(e.kg)} · ${shortDate(e.recordedAt)}`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () => {
          if (deleteBodyWeight(e.id)) reload();
        },
      },
    ]);

  return (
    <Screen footer={<Button label="Registrar peso" icon="add" onPress={() => setAdding(true)} />}>
      <Header title="Peso corporal" />
      {trend ? (
        <Appear index={0}>
          <Card color={colors.destacado} style={styles.hero}>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Peso actual
            </Text>
            <AnimatedNumber value={trend.current} format={(v) => formatKg(Math.round(v * 10) / 10)} />
            <View style={styles.deltas}>
              {trend.last30 !== null ? <Delta label="30 días" value={trend.last30} /> : null}
              {trend.total !== null ? <Delta label="desde el inicio" value={trend.total} /> : null}
            </View>
          </Card>
        </Appear>
      ) : null}

      {entries.length > 1 ? (
        <Appear index={1}>
          <Card bordered>
            <View style={styles.toggle}>
              {(Object.keys(PERIODS) as Period[]).map((p) => (
                <Pressable
                  key={p}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: p === period }}
                  onPress={() => setPeriod(p)}
                  style={[styles.toggleItem, p === period && styles.toggleOn]}
                >
                  <Text variant="etiqueta" color={p === period ? colors.sobrePrincipal : colors.texto}>
                    {p}
                  </Text>
                </Pressable>
              ))}
            </View>
            <AreaChart points={points} fill={colors.cielo} line={colors.texto} dot={colors.principal} labels={axisLabels(from, now)} />
          </Card>
        </Appear>
      ) : (
        <EmptyState
          title="Empieza tu registro"
          text="Anota tu peso de vez en cuando y aquí verás cómo cambia. Tu mapa de fuerza usa siempre el último."
          mood="conGanas"
          size={100}
        />
      )}

      <Appear index={2}>
        <BrioTip text={comment(trend?.last30 ?? trend?.total ?? null, goal)} mood="feliz" />
      </Appear>

      {entries.length ? (
        <Appear index={3}>
          <SectionHeader title="Historial" />
          <View style={styles.list}>
            {[...entries].reverse().map((e, i, all) => {
              const prev = all[i + 1];
              return (
                <View key={e.id} style={styles.row}>
                  <View style={styles.flex}>
                    <Text variant="cuerpoFuerte">{formatKg(e.kg)}</Text>
                    <Text variant="etiqueta" color={colors.textoSecundario}>
                      {capitalize(shortDate(e.recordedAt))}
                    </Text>
                  </View>
                  {prev ? (
                    <Text variant="etiqueta" color={e.kg >= prev.kg ? colors.principal : colors.cielo}>
                      {signed(e.kg - prev.kg)}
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

      {adding ? (
        <NumberPicker
          visible
          title="Tu peso hoy"
          value={trend?.current ?? getProfile()?.bodyWeightKg ?? 70}
          step={0.1}
          min={30}
          quick={[-0.5, 0.5]}
          format={formatKg}
          onClose={() => setAdding(false)}
          onSubmit={save}
        />
      ) : null}
    </Screen>
  );
}

function Delta({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.delta}>
      <Ionicons name={value > 0 ? 'trending-up' : value < 0 ? 'trending-down' : 'remove'} size={16} color={colors.principal} />
      <Text variant="cuerpoFuerte">{signed(value)}</Text>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { gap: space.xs },
  deltas: { flexDirection: 'row', flexWrap: 'wrap', gap: space.l, marginTop: space.s },
  delta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  toggle: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borde,
    padding: 3,
    marginBottom: space.s,
  },
  toggleItem: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  toggleOn: { backgroundColor: colors.principal },
  list: {
    borderRadius: radius.l,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
    paddingHorizontal: space.l,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    paddingVertical: space.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.borde,
  },
});
