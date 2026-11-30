import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';

import { type WeightEntry, weightTrend } from '@/domain/bodyWeight';
import { e1rmSeries, exercisesDone, nextSuggestion, trend, weeksWithoutImproving } from '@/domain/progress';
import { weeklyStreak } from '@/domain/rewards';
import { exerciseStrength, muscleStrength } from '@/domain/strength';
import type { Profile, Session } from '@/domain/types';
import { weekStart } from '@/domain/week';
import { formatKg } from '@/domain/workout';
import { say } from '@/features/brio/say';
import { ExerciseLink } from '@/features/exercises/ExerciseLink';
import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { axisLabels, capitalize, monthName } from '@/features/progress/format';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { getProfile, listBodyWeights } from '@/persistence/repos/profileRepo';
import { getKv, setKv } from '@/persistence/repos/rewardsRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';
import { AreaChart } from '@/ui/components/AreaChart';
import { Badge } from '@/ui/components/Badge';
import { BodyMap, LEVEL_COLORS } from '@/ui/components/BodyMap';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { EmptyState } from '@/ui/components/EmptyState';
import { GlowBackground } from '@/ui/components/GlowBackground';
import { Screen } from '@/ui/components/Screen';
import { SpeechBubble } from '@/ui/components/SpeechBubble';
import { Text } from '@/ui/components/Text';
import { AnimatedNumber } from '@/ui/motion/AnimatedNumber';
import { Appear } from '@/ui/motion/Appear';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { colors, radius, space } from '@/ui/tokens';

const DAY = 24 * 3600 * 1000;
const PERIODS = { Mes: 30, '3 meses': 91, Año: 365 } as const;
type Period = keyof typeof PERIODS;

/** Frame "4 · Progreso". */
export default function ProgressTab() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [now, setNow] = useState(0);
  const [period, setPeriod] = useState<Period>('3 meses');
  const [exerciseId, setExerciseId] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  const [weights, setWeights] = useState<WeightEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      const all = getFinishedSessionsSince(0);
      const t = Date.now();
      setSessions(all);
      setWeights(listBodyWeights());
      setProfile(getProfile());
      setNow(t);
      // PRD metric: Progreso visits per week (hidden "Estadísticas de prueba").
      setKv('stats:progressVisits', [...getKv<number[]>('stats:progressVisits', []), t].slice(-200));
      const stalled = exercisesDone(all).find((id) => trend(all, id, t) === 'estancado');
      setTip(
        stalled
          ? say('plateau', {
              exercise: exerciseName(stalled).toLowerCase(),
              weeks: weeksWithoutImproving(all, stalled, t),
              next: nextSuggestion(all, stalled, t) ?? '',
            })
          : all.length
            ? say('sessionEnd')
            : null,
      );
    }, []),
  );

  const done = useMemo(() => exercisesDone(sessions), [sessions]);
  const selected = exerciseId ?? done[0] ?? null;
  const from = now - PERIODS[period] * DAY;
  const series = useMemo(() => (selected ? e1rmSeries(sessions, selected, from) : []), [sessions, selected, from]);
  const latest = series[series.length - 1]?.e1rm ?? 0;
  const delta = series.length > 1 ? latest - series[0].e1rm : 0;

  const month = new Date(now).getMonth();
  const monthStart = new Date(new Date(now).getFullYear(), month, 1).getTime();
  const inMonth = sessions.filter((s) => s.startedAt >= monthStart);
  const goal = profile?.weeklyGoal ?? 3;
  const weeksInMonth = Math.max(1, Math.ceil((now - weekStart(monthStart)) / (7 * DAY)));
  const streak = weeklyStreak(sessions, goal, now).current;
  const metWeeks = Array.from({ length: weeksInMonth }, (_, i) => weekStart(monthStart) + i * 7 * DAY).filter((w) => {
    const days = new Set(
      sessions.filter((s) => s.startedAt >= w && s.startedAt < w + 7 * DAY).map((s) => new Date(s.startedAt).toDateString()),
    );
    return days.size >= goal;
  }).length;
  const rising = done.filter((id) => trend(sessions, id, now) === 'subiendo');
  const stalled = done.find((id) => trend(sessions, id, now) === 'estancado');

  const mapFills = useMemo(() => {
    if (!profile) return {};
    const muscles = muscleStrength(exerciseStrength(sessions, profile.bodyWeightKg, profile.sex, profile.age), now);
    return Object.fromEntries(muscles.map((m) => [m.muscle, { color: LEVEL_COLORS[m.level], opacity: m.dimmed ? 0.4 : 1 }]));
  }, [sessions, profile, now]);
  const weightDelta = weightTrend(weights, now)?.last30 ?? null;

  if (sessions.length === 0)
    return (
      <Screen tab background="progress">
        <Appear>
          <Text variant="tituloXL">Progreso</Text>
        </Appear>
        <EmptyState
          title="Tu progreso empieza aquí"
          text="Después de tu primer entreno verás tu fuerza, tu constancia y tu mapa de fuerza."
          mood="conGanas"
        >
          <Button label="Ir a entrenar" icon="play" onPress={() => router.navigate('/')} />
        </EmptyState>
        <Appear index={3}>
          <Text variant="tituloM" style={styles.sectionTitle}>
            Lo que vas a ver aquí
          </Text>
          <View style={styles.features}>
            {[
              { icon: 'trending-up', title: 'Tu fuerza', text: 'Cuánto subes en cada ejercicio, con tu 1RM estimado.' },
              { icon: 'body', title: 'Mapa de fuerza', text: 'Tu nivel por músculo, de Principiante a Élite.' },
              { icon: 'flame', title: 'Constancia', text: 'Semanas cumplidas, racha y resumen del mes.' },
            ].map((f) => (
              <Card key={f.title} bordered style={styles.feature}>
                <View style={styles.featureIcon}>
                  <Ionicons name={f.icon as 'body'} size={22} color={colors.principal} />
                </View>
                <View style={styles.flex}>
                  <Text variant="cuerpoFuerte">{f.title}</Text>
                  <Text variant="etiqueta" color={colors.textoSecundario}>
                    {f.text}
                  </Text>
                </View>
              </Card>
            ))}
          </View>
        </Appear>
      </Screen>
    );

  return (
    <Screen tab background="progress">
      <View style={styles.header}>
        <Text variant="tituloXL">Progreso</Text>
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
      </View>

      {tip ? (
        <Appear index={0} style={styles.brioRow}>
          <View style={styles.brio}>
            <GlowBackground size={150} />
            <BrioAlive size={64} mood="feliz" />
          </View>
          <SpeechBubble text={capitalize(tip)} />
        </Appear>
      ) : null}

      {selected ? (
        <Appear index={1}>
          <Card bordered>
            <View style={styles.chartHead}>
              <Pressable accessibilityRole="button" onPress={() => setPicking(true)} style={styles.dropdown}>
                <ExerciseThumb id={selected} size={24} />
                <Text variant="cuerpoFuerte" color={colors.sobrePrincipal}>
                  {exerciseName(selected)}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.sobrePrincipal} />
              </Pressable>
              {delta ? (
                <Badge
                  label={`${delta > 0 ? '+' : '−'}${formatKg(Math.abs(Math.round(delta)))} en ${period === 'Mes' ? '1 mes' : period.toLowerCase()}`}
                  color={colors.coral}
                />
              ) : null}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: '/progress/exercise/[id]',
                  params: { id: selected },
                })
              }
            >
              <Text variant="cifra">
                {formatKg(Math.round(latest))}{' '}
                <Text variant="etiqueta" color={colors.textoSecundario}>
                  fuerza estimada (1RM)
                </Text>
              </Text>
            </Pressable>
            <AreaChart
              points={series.map((p) => ({ t: p.t, v: p.e1rm }))}
              fill={colors.cielo}
              line={colors.texto}
              dot={colors.principal}
              labels={axisLabels(from, now)}
            />
          </Card>
        </Appear>
      ) : null}

      <Appear index={2}>
        <Card bordered style={styles.mapLink} onPress={() => router.push('/progress/map')} accessibilityLabel="Abrir mapa de fuerza">
          <View style={styles.flex}>
            <Text variant="tituloM">Mapa de fuerza</Text>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              Tu nivel por músculo, comparado con personas como tú
            </Text>
          </View>
          <BodyMap fills={mapFills} height={110} labels={false} />
          <Ionicons name="chevron-forward" size={18} color={colors.textoSecundario} />
        </Card>
      </Appear>

      {weights.length > 1 ? (
        <Appear index={3}>
          <Card bordered onPress={() => router.push('/profile/weight')} accessibilityLabel="Ver peso corporal">
            <View style={styles.weightHead}>
              <View style={styles.flex}>
                <Text variant="tituloM">Peso corporal</Text>
                <Text variant="etiqueta" color={colors.textoSecundario}>
                  {formatKg(weights[weights.length - 1].kg)}
                  {weightDelta !== null
                    ? ` · ${weightDelta > 0 ? '+' : weightDelta < 0 ? '−' : '±'}${formatKg(Math.abs(Math.round(weightDelta * 10) / 10))} en 30 días`
                    : ''}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textoSecundario} />
            </View>
            <AreaChart
              points={weights.map((w) => ({ t: w.recordedAt, v: w.kg }))}
              fill={colors.cielo}
              line={colors.texto}
              dot={colors.principal}
              height={70}
              labels={[]}
            />
          </Card>
        </Appear>
      ) : null}

      {inMonth.length ? (
        <Appear index={3}>
          <Text variant="tituloM" style={styles.sectionTitle}>
            Resumen de {monthName(month)}
          </Text>
          <View style={styles.grid}>
            <Card bordered style={styles.cell}>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                Sesiones
              </Text>
              <AnimatedNumber value={inMonth.length} variant="tituloL" />
              <Text variant="etiqueta">de {goal * weeksInMonth} planeadas</Text>
            </Card>
            {metWeeks > 0 ? (
              <Card bordered style={styles.cell}>
                <Text variant="etiqueta" color={colors.textoSecundario}>
                  Constancia
                </Text>
                <Text variant="tituloL">{Math.round((metWeeks / weeksInMonth) * 100)} %</Text>
                <Text variant="etiqueta">
                  {streak} {streak === 1 ? 'semana seguida' : 'semanas seguidas'}
                </Text>
              </Card>
            ) : null}
            {rising.length ? (
              <Card color={colors.coral} style={styles.cell}>
                <Text variant="etiqueta" color={colors.sobreAcento}>
                  Subiendo
                </Text>
                <Text variant="tituloM" color={colors.sobreAcento}>
                  {rising.length} {rising.length === 1 ? 'ejercicio' : 'ejercicios'}
                </Text>
                <Text variant="etiqueta" color={colors.sobreAcento}>
                  vs. {monthName((month + 11) % 12)}
                </Text>
              </Card>
            ) : null}
            {stalled ? (
              <Card color={colors.principal} style={styles.cell}>
                <Text variant="etiqueta" color={colors.sobrePrincipal}>
                  Estancado
                </Text>
                <ExerciseLink id={stalled} size={32} variant="tituloM" color={colors.sobrePrincipal} />
                <Text variant="etiqueta" color={colors.sobrePrincipal}>
                  hace {weeksWithoutImproving(sessions, stalled, now)} semanas
                </Text>
              </Card>
            ) : null}
          </View>
        </Appear>
      ) : null}

      <Modal visible={picking} transparent animationType="slide" onRequestClose={() => setPicking(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPicking(false)} accessibilityLabel="Cerrar" />
        <View style={styles.sheet}>
          <Text variant="tituloM">Elige un ejercicio</Text>
          <FlatList
            data={done}
            keyExtractor={(id) => id}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setExerciseId(item);
                  setPicking(false);
                }}
                style={styles.option}
              >
                <ExerciseThumb id={item} size={40} />
                <Text variant="cuerpoFuerte" color={item === selected ? colors.principal : colors.texto}>
                  {exerciseName(item)}
                </Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggle: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borde,
    padding: 4,
  },
  toggleItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  toggleOn: { backgroundColor: colors.principal },
  chartHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.principal,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  mapLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: space.l,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  flex: { flex: 1, gap: 2 },
  brioRow: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  brio: { width: 76, height: 90, alignItems: 'center', justifyContent: 'center' },
  features: { gap: space.s },
  feature: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.destacado,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightHead: { flexDirection: 'row', alignItems: 'center' },
  sectionTitle: { marginBottom: space.m },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  cell: { flexBasis: '47%', flexGrow: 1, gap: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    maxHeight: '60%',
    backgroundColor: colors.superficie,
    borderTopLeftRadius: radius.l,
    borderTopRightRadius: radius.l,
    padding: space.xl,
    gap: space.m,
  },
  option: {
    paddingVertical: space.s,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
  },
});
