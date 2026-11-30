import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { bmiCategory, estimateBodyFat } from '@/domain/bodyComposition';
import type { Profile } from '@/domain/types';
import { formatKg } from '@/domain/workout';
import { getProfile, listBodyWeights } from '@/persistence/repos/profileRepo';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Text } from '@/ui/components/Text';
import { AnimatedNumber } from '@/ui/motion/AnimatedNumber';
import { colors, space } from '@/ui/tokens';

import { type BodyEntryKind, BodyEntrySheet } from './BodyEntrySheet';
import { formatBmi, formatPct } from './format';

const DAY = 24 * 3600 * 1000;
type Entry = ReturnType<typeof listBodyWeights>[number];

/** Latest measured body fat if it is recent (30 days), else the CUN-BAE estimate of the latest weight. */
export function currentFat(entries: Entry[], p: Profile | null, now: number) {
  const latest = entries[entries.length - 1];
  const measured = [...entries].reverse().find((e) => e.fatPct !== null);
  if (measured && measured.fatPct !== null && now - measured.recordedAt < 30 * DAY) return { kind: 'measured' as const, pct: measured.fatPct };
  if (latest?.bmi && p) {
    const est = estimateBodyFat({ sex: p.sex, age: p.age, bmi: latest.bmi });
    return { kind: 'estimate' as const, pct: est.pct, low: est.low, high: est.high };
  }
  return null;
}

/** Home card: weight, BMI and body fat with one-tap logging. */
export function BodyCard() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [now, setNow] = useState(0);
  const [sheet, setSheet] = useState<BodyEntryKind | null>(null);
  const reload = useCallback(() => {
    setEntries(listBodyWeights());
    setProfile(getProfile());
    setNow(Date.now());
  }, []);
  useFocusEffect(reload);
  const latest = entries[entries.length - 1];
  const fat = currentFat(entries, profile, now);

  return (
    <Card bordered style={styles.card}>
      <View style={styles.head}>
        <Text variant="tituloM" style={styles.flex}>
          Tu cuerpo
        </Text>
        <Text variant="cuerpoFuerte" color={colors.principal} onPress={() => router.push('/profile/weight')}>
          Ver progreso
        </Text>
      </View>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Peso
          </Text>
          <AnimatedNumber value={latest?.kg ?? 0} format={(v) => formatKg(Math.round(v * 10) / 10)} variant="tituloL" />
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
            {fat.kind === 'estimate' ? (
              <Text variant="pestana" color={colors.textoSecundario}>
                {Math.round(fat.low)}–{Math.round(fat.high)} %
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
      {profile && !profile.heightCm ? (
        <Card color={colors.cielo} style={styles.height} onPress={() => setSheet('height')} accessibilityLabel="Agregar altura">
          <Ionicons name="resize-outline" size={18} color={colors.sobreAcento} />
          <Text variant="etiqueta" color={colors.sobreAcento} style={styles.flex}>
            Agrega tu altura para calcular tu IMC y tu % de grasa
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.sobreAcento} />
        </Card>
      ) : null}
      <View style={styles.actions}>
        <Button label="Registrar peso" icon="scale-outline" height={46} style={styles.flex} onPress={() => setSheet('weight')} />
        <Button label="% grasa" icon="water-outline" variant="outline" height={46} style={styles.flex} onPress={() => setSheet('fat')} />
      </View>
      {sheet ? <BodyEntrySheet kind={sheet} onClose={() => setSheet(null)} onSaved={reload} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.m },
  head: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  stats: { flexDirection: 'row', gap: space.m },
  stat: { flex: 1, gap: 2 },
  height: { flexDirection: 'row', alignItems: 'center', gap: space.s, padding: space.m },
  actions: { flexDirection: 'row', gap: space.s },
});
