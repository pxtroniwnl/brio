import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { findRecords, weeklyStreak } from '@/domain/rewards';
import { formatVolume, sessionVolume } from '@/domain/workout';
import { capitalize, dayTile, monthName } from '@/features/progress/format';
import { getProfile } from '@/persistence/repos/profileRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { ListRow, Tile } from '@/ui/components/ListRow';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';
import { useOnce } from '@/ui/useNow';

const LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** Frame "2c · Historial". */
export default function History() {
  const now = useOnce(() => Date.now());
  const sessions = useOnce(() => getFinishedSessionsSince(0).sort((a, b) => a.startedAt - b.startedAt));
  const [offset, setOffset] = useState(0);
  const base = new Date(now);
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const inMonth = sessions.filter((s) => {
    const d = new Date(s.startedAt);
    return d.getFullYear() === first.getFullYear() && d.getMonth() === first.getMonth();
  });
  const trained = new Set(inMonth.map((s) => new Date(s.startedAt).getDate()));
  const isToday = (day: number) => offset === 0 && day === base.getDate();
  const goal = getProfile()?.weeklyGoal ?? 3;
  const closed = weeklyStreak(sessions, goal, now).current;

  return (
    <Screen>
      <Header title="Historial" />
      <Card bordered style={styles.calendar}>
        <View style={styles.monthRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" hitSlop={12} onPress={() => setOffset((o) => o - 1)}>
            <Ionicons name="chevron-back" size={20} color={colors.texto} />
          </Pressable>
          <Text variant="tituloM">
            {capitalize(monthName(first.getMonth()))} {first.getFullYear()}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Mes siguiente" hitSlop={12} disabled={offset >= 0} onPress={() => setOffset((o) => o + 1)}>
            <Ionicons name="chevron-forward" size={20} color={offset >= 0 ? colors.borde : colors.texto} />
          </Pressable>
        </View>
        <View style={styles.grid}>
          {LABELS.map((l) => (
            <View key={l} style={styles.cell}>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                {l}
              </Text>
            </View>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <View key={`b${i}`} style={styles.cell} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
            <View key={day} style={styles.cell}>
              <View style={[styles.day, trained.has(day) && styles.trained, isToday(day) && !trained.has(day) && styles.today]}>
                <Text variant="cuerpoFuerte" color={trained.has(day) ? colors.sobrePrincipal : colors.texto}>
                  {day}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          {inMonth.length} entrenos este mes · {closed} {closed === 1 ? 'semana cerrada' : 'semanas cerradas'}
        </Text>
      </Card>
      <Text variant="tituloM">Sesiones</Text>
      {[...inMonth].reverse().map((s, i) => {
        const records = findRecords(sessions.filter((h) => h.startedAt < s.startedAt), s).length;
        const minutes = Math.round(((s.endedAt ?? s.startedAt) - s.startedAt) / 60000);
        return (
          <ListRow
            key={s.id}
            title={s.name}
            subtitle={`${minutes} min · ${formatVolume(sessionVolume(s))}${records ? ` · ${records} ${records === 1 ? 'récord' : 'récords'}` : ''}`}
            left={<Tile label={dayTile(s.startedAt)} color={[colors.coral, colors.cielo, colors.principal][i % 3]} size={48} />}
            onPress={() => router.push({ pathname: '/session/summary', params: { id: String(s.id) } })}
          />
        );
      })}
      {inMonth.length === 0 ? <Text color={colors.textoSecundario}>No entrenaste este mes.</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: space.m, padding: space.l },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  trained: { backgroundColor: colors.principal },
  today: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.principal },
});
