import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Routine, Session } from '@/domain/types';
import { weekdayIndex, weekdayName } from '@/domain/week';
import { openRoutineEditor } from '@/features/routines/draft';
import { applyTemplate, TEMPLATES } from '@/features/routines/templates';
import { listRoutines, reorderRoutines } from '@/persistence/repos/routineRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';
import { Badge } from '@/ui/components/Badge';
import { Card } from '@/ui/components/Card';
import { DraggableList } from '@/ui/components/DraggableList';
import { ListRow, Tile, tileColor } from '@/ui/components/ListRow';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

const DAY = 24 * 3600 * 1000;
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

/** "hecha el viernes", "toca el martes", "hace 9 días". */
function status(r: Routine, sessions: Session[], now: number): string {
  const last = sessions.filter((s) => s.routineId === r.id).sort((a, b) => b.startedAt - a.startedAt)[0];
  const days = last ? Math.floor((now - last.startedAt) / DAY) : null;
  if (days !== null && days < 7) return `hecha el ${weekdayName(last!.startedAt)}`;
  const today = weekdayIndex(now);
  const nextDay = [...r.days].sort((a, b) => ((a - today + 7) % 7) - ((b - today + 7) % 7))[0];
  if (nextDay !== undefined && days === null) return nextDay === today ? 'toca hoy' : `toca el ${weekdayName(now + ((nextDay - today + 7) % 7) * DAY)}`;
  if (days === null) return 'sin hacer aún';
  return days < 14 ? `hace ${days} días` : `hace ${Math.floor(days / 7)} semanas`;
}

/** Frame "5 · Rutinas". */
export default function RoutinesTab() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [now, setNow] = useState(0);
  const [ordering, setOrdering] = useState(false);
  const [allTemplates, setAllTemplates] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setRoutines(listRoutines());
      setSessions(getFinishedSessionsSince(0));
      setNow(Date.now());
    }, []),
  );
  const today = weekdayIndex(now);
  const templates = allTemplates ? TEMPLATES : TEMPLATES.filter((t) => t.id === 'fullbody-3' || t.id === 'ppl-6');

  const row = (r: Routine, i: number, handle?: object) => (
    <ListRow
      title={r.name}
      subtitle={`${r.exercises.length} ejercicios · ${status(r, sessions, now)}`}
      left={<Tile label={initials(r.name)} color={tileColor(i)} />}
      highlighted={r.days.includes(today)}
      right={
        <>
          {r.days.includes(today) ? <Badge label="Hoy" /> : null}
          {handle ? (
            <View {...handle} style={styles.handle} accessibilityLabel="Arrastrar para ordenar">
              <Ionicons name="reorder-three" size={22} color={colors.textoSecundario} />
            </View>
          ) : null}
        </>
      }
      onPress={handle ? undefined : () => router.push({ pathname: '/routines/[id]', params: { id: String(r.id) } })}
      chevron={!handle}
    />
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="tituloXL">Rutinas</Text>
        <Pressable accessibilityRole="button" onPress={() => openRoutineEditor(null)} style={styles.create}>
          <Ionicons name="add" size={20} color={colors.sobrePrincipal} />
          <Text variant="cuerpoFuerte" color={colors.sobrePrincipal}>
            Crear
          </Text>
        </Pressable>
      </View>
      <Text color={colors.textoSecundario}>Crea todas las que quieras. Siempre gratis.</Text>

      <View style={styles.section}>
        <Text variant="tituloM">Mis rutinas</Text>
        {routines.length > 1 ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setOrdering((o) => !o)}>
            <Text variant="cuerpoFuerte" color={colors.principal}>
              {ordering ? 'Listo' : 'Ordenar'}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {routines.length === 0 ? (
        <Text color={colors.textoSecundario}>Aún no tienes rutinas. Crea una o empieza con una plantilla.</Text>
      ) : ordering ? (
        <DraggableList
          items={routines}
          keyOf={(r) => String(r.id)}
          rowHeight={78}
          renderItem={(r, i, handle) => row(r, i, handle)}
          onReorder={(next) => {
            setRoutines(next);
            reorderRoutines(next.map((r) => r.id));
          }}
        />
      ) : (
        <View style={styles.list}>{routines.map((r, i) => <View key={r.id}>{row(r, i)}</View>)}</View>
      )}

      <View style={styles.section}>
        <Text variant="tituloM">Plantillas para empezar</Text>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setAllTemplates((a) => !a)}>
          <Text variant="cuerpoFuerte" color={colors.principal}>
            {allTemplates ? 'Ver menos' : 'Ver todas'}
          </Text>
        </Pressable>
      </View>
      <View style={styles.templates}>
        {templates.map((t, i) => (
          <Card
            key={t.id}
            color={i % 2 ? colors.coral : colors.cielo}
            style={styles.template}
            accessibilityLabel={`Usar plantilla ${t.name}`}
            onPress={() => {
              applyTemplate(t);
              setRoutines(listRoutines());
            }}
          >
            <Text variant="cuerpoFuerte" color={colors.sobreAcento}>
              {t.name}
            </Text>
            <Text variant="etiqueta" color={colors.sobreAcento}>
              {t.level} · {t.days} días
            </Text>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  create: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.principal,
    borderRadius: radius.pill,
    paddingHorizontal: space.l,
    height: 44,
  },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.s },
  list: { gap: space.s },
  handle: { padding: 4 },
  templates: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  template: { flexGrow: 1, flexBasis: '45%', borderRadius: radius.m, gap: 4 },
});
