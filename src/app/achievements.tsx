import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { MEDAL_FAMILIES, medalValues, tierReached } from '@/domain/medals';
import { bestWeeklyStreak, levelFor, LEVELS, WILDCARD_EVERY_WEEKS, weeklyStreak } from '@/domain/rewards';
import { exerciseStrength, muscleStrength } from '@/domain/strength';
import { getProfile } from '@/persistence/repos/profileRepo';
import { totalLlama } from '@/persistence/repos/rewardsRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';
import { AnimatedBar } from '@/ui/motion/AnimatedBar';
import { Appear } from '@/ui/motion/Appear';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { LevelBar } from '@/ui/components/LevelBar';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { useOnce } from '@/ui/useNow';
import { colors, space } from '@/ui/tokens';

/** Bronze, silver, gold; dimmed versions when not reached (Figma "Medalla"). */
const TIER_COLORS = ['#C98A4B', '#C9CDD2', '#E3C35A'];
const DIM = ['#4A3A2A', '#3A3B3D', '#4A4426'];

/** Frame "7c · Logros". */
export default function Achievements() {
  const data = useOnce(() => {
    const now = Date.now();
    const profile = getProfile();
    const goal = profile?.weeklyGoal ?? 3;
    const sessions = getFinishedSessionsSince(0);
    const muscles = profile ? muscleStrength(exerciseStrength(sessions, profile.bodyWeightKg, profile.sex, profile.age), now) : [];
    return {
      llama: totalLlama(),
      streak: weeklyStreak(sessions, goal, now),
      values: medalValues({
        bestWeeklyStreak: bestWeeklyStreak(sessions, goal, now),
        sessions,
        bodyWeightKg: profile?.bodyWeightKg ?? 0,
        musclesIntermediatePlus: muscles.filter((m) => m.level >= 2).length,
      }),
    };
  });
  const level = levelFor(data.llama);
  const dots = Math.max(WILDCARD_EVERY_WEEKS, data.streak.current + 1);

  return (
    <Screen>
      <Header title="Logros" />
      <Card bordered>
        <View style={styles.row}>
          <BrioAlive size={64} mood="orgulloso" />
          <View>
            <Text variant="tituloL">{level.name}</Text>
            <Text color={colors.textoSecundario}>
              Nivel {level.level} de {LEVELS.length}
            </Text>
          </View>
        </View>
        <LevelBar label={`${level.name} · nivel ${level.level}`} value={data.llama} max={level.next?.from ?? null} />
      </Card>
      <Card bordered>
        <View style={styles.between}>
          <Text variant="tituloM">
            {data.streak.current
              ? `${data.streak.current} ${data.streak.current === 1 ? 'semana seguida' : 'semanas seguidas'}`
              : 'Tu racha semanal'}
          </Text>
          {data.streak.wildcards ? (
            <Text variant="cuerpoFuerte" color={colors.cielo}>
              {data.streak.wildcards} {data.streak.wildcards === 1 ? 'comodín' : 'comodines'}
            </Text>
          ) : null}
        </View>
        {data.streak.current === 0 ? (
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Cumple tu meta semanal y aquí se enciende la primera. Cada 8 semanas ganas un comodín.
          </Text>
        ) : null}
        <View style={styles.dots}>
          {Array.from({ length: Math.min(dots, 12) }, (_, i) => (
            <View key={i} style={[styles.dot, i < data.streak.current && styles.dotOn]} />
          ))}
        </View>
      </Card>
      {MEDAL_FAMILIES.map((f, fi) => {
        const value = data.values[f.id];
        const reached = tierReached(value, f.tiers);
        const nextTier = f.tiers[reached];
        return (
          <Appear key={f.id} index={fi + 3} style={styles.family}>
            <View style={styles.familyHead}>
              <Text variant="tituloM">{f.name}</Text>
              {nextTier !== undefined ? (
                <Text variant="etiqueta" color={colors.textoSecundario}>
                  {f.id === 'fuerza'
                    ? `${value.toFixed(2).replace('.', ',')}× de ${f.label(nextTier)}`
                    : `${Math.floor(value)} de ${f.label(nextTier)}`}
                </Text>
              ) : (
                <Text variant="etiqueta" color={colors.principal}>
                  ¡Completa!
                </Text>
              )}
            </View>
            {nextTier !== undefined ? <AnimatedBar progress={value / nextTier} height={6} /> : null}
            <View style={styles.medals}>
              {f.tiers.map((t, i) => (
                <View
                  key={t}
                  style={styles.medal}
                  accessibilityLabel={`${f.name} ${['bronce', 'plata', 'oro'][i]}: ${i < reached ? 'lograda' : 'pendiente'}`}
                >
                  <Animated.View
                    entering={ZoomIn.delay(fi * 80 + i * 90).springify()}
                    style={[styles.circle, { backgroundColor: i < reached ? TIER_COLORS[i] : DIM[i] }]}
                  >
                    <Ionicons name={i < reached ? 'star' : 'lock-closed'} size={i < reached ? 24 : 18} color={colors.sobreAcento} />
                  </Animated.View>
                  <Text variant="etiqueta" color={i < reached ? colors.texto : colors.textoSecundario}>
                    {f.label(t)}
                  </Text>
                </View>
              ))}
            </View>
          </Appear>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: space.s },
  dot: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.destacado },
  dotOn: { backgroundColor: colors.principal },
  family: { gap: space.m },
  familyHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  medals: { flexDirection: 'row', justifyContent: 'space-between' },
  medal: { alignItems: 'center', gap: 6, width: 72 },
  circle: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
});
