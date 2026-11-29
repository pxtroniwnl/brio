import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ageBracket, LEVEL_NAME, MUSCLES, type Muscle } from '@/domain/strength';
import { useStrength } from '@/features/progress/useStrength';
import { BodyMap, LEVEL_COLORS } from '@/ui/components/BodyMap';
import { BrioTip } from '@/ui/components/BrioTip';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const SEX_LABEL = { male: 'hombres', female: 'mujeres', unspecified: 'personas' } as const;
const joinNames = (ms: Muscle[]) => ms.map((m) => MUSCLES[m]).join(' y ');

/** Frame "4c · Mapa de fuerza" (PRD story 11). */
export default function StrengthMap() {
  const { profile, muscles } = useStrength();
  const fills = Object.fromEntries(muscles.map((m) => [m.muscle, { color: LEVEL_COLORS[m.level], opacity: m.dimmed ? 0.4 : 1 }]));
  const ranked = [...muscles].filter((m) => m.level > 0).sort((a, b) => b.points - a.points);
  const strongest = ranked.slice(0, 2).map((m) => m.muscle);
  const weakest = [...muscles].sort((a, b) => a.points - b.points).slice(0, 2).map((m) => m.muscle);

  return (
    <Screen>
      <Header title="Mapa de fuerza" />
      {profile ? (
        <Text color={colors.textoSecundario}>
          Comparado con {SEX_LABEL[profile.sex]} de {ageBracket(profile.age)} y {Math.round(profile.bodyWeightKg)} kg, con tus mejores series de las últimas 6 semanas.
        </Text>
      ) : null}
      <Card bordered style={styles.map}>
        <BodyMap fills={fills} onPress={(m) => router.push({ pathname: '/progress/muscle/[id]', params: { id: m } })} />
      </Card>
      <View style={styles.legend}>
        {LEVEL_NAME.map((name, level) => (
          <View key={name} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: LEVEL_COLORS[level] }]} />
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {name}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.row}>
        <Card bordered style={styles.flex}>
          <Text variant="etiqueta" color={colors.coral}>
            Más fuerte
          </Text>
          <Text variant="cuerpoFuerte">{strongest.length ? joinNames(strongest) : 'Aún sin datos'}</Text>
        </Card>
        <Card bordered style={styles.flex}>
          <Text variant="etiqueta" color={colors.cielo}>
            Por trabajar
          </Text>
          <Text variant="cuerpoFuerte">{joinNames(weakest)}</Text>
        </Card>
      </View>
      <BrioTip text="Toca un músculo para ver qué ejercicios lo suben de nivel." />
    </Screen>
  );
}

const styles = StyleSheet.create({
  map: { paddingVertical: space.xl },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  row: { flexDirection: 'row', gap: space.m },
  flex: { flex: 1, gap: 4 },
});
