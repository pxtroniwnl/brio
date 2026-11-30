import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import type { ComponentProps } from 'react';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { levelFor } from '@/domain/rewards';
import type { Profile } from '@/domain/types';
import { formatTime } from '@/domain/week';
import { formatKg, setDisplayUnit } from '@/domain/workout';
import { APP_VERSION, EXPERIENCE_LABEL, GOAL_LABEL } from '@/features/profile/labels';
import { rescheduleReminders } from '@/features/profile/reminders';
import { getProfile, saveProfile } from '@/persistence/repos/profileRepo';
import { totalLlama } from '@/persistence/repos/rewardsRepo';
import { formatInt, LevelBar } from '@/ui/components/LevelBar';
import { Appear } from '@/ui/motion/Appear';
import { BrioAlive } from '@/ui/motion/BrioAlive';
import { Card } from '@/ui/components/Card';
import { NumberPicker } from '@/ui/components/NumberPicker';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';
import { formatClock } from '@/ui/useNow';

type IconName = ComponentProps<typeof Ionicons>['name'];
const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** Frame "6 · Perfil y ajustes". */
export default function ProfileTab() {
  const [p, setP] = useState<Profile | null>(null);
  const [picker, setPicker] = useState<'goal' | 'rest' | null>(null);
  useFocusEffect(useCallback(() => setP(getProfile()), []));
  if (!p) return null;

  const update = (patch: Partial<Profile>) => {
    const next = { ...p, ...patch };
    saveProfile(next);
    setP(next);
    void rescheduleReminders();
  };
  const llama = totalLlama();
  const level = levelFor(llama);
  const reminder = p.reminder ? `${p.reminder.days.map((d) => WEEKDAYS[d]).join(' ')} · ${formatTime(p.reminder.time)}` : 'Apagado';

  return (
    <Screen tab>
      <Appear index={0}>
        <Text variant="tituloXL">Perfil</Text>
      </Appear>
      <Appear index={1}>
        <Card bordered style={styles.row} onPress={() => router.push('/profile/edit')} accessibilityLabel="Editar perfil">
          {p.name ? (
            <View style={styles.avatar}>
              <Text variant="tituloL" color={colors.sobrePrincipal}>
                {p.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          ) : (
            <BrioAlive size={52} mood="feliz" />
          )}
          <View style={styles.flex}>
            <Text variant="tituloM" color={p.name ? colors.texto : colors.principal}>
              {p.name ?? '¿Cómo te digo? Toca para agregar tu nombre'}
            </Text>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {EXPERIENCE_LABEL[p.experience]} · {p.weeklyGoal} días por semana · {GOAL_LABEL[p.goal]}
            </Text>
          </View>
          <Ionicons name="pencil" size={18} color={colors.texto} />
        </Card>
      </Appear>

      {llama > 0 ? (
        <Appear index={2}>
          <Card color={colors.destacado} style={styles.row} onPress={() => router.push('/achievements')} accessibilityLabel="Ver logros">
            <BrioAlive size={56} mood="orgulloso" />
            <View style={styles.flex}>
              <Text variant="cuerpoFuerte">
                {level.name} · nivel {level.level}
              </Text>
              <LevelBar
                label={level.next ? `Faltan ${formatInt(level.toNext)} para ${level.next.name}` : '¡Nivel máximo!'}
                value={llama}
                max={level.next?.from ?? null}
              />
            </View>
          </Card>
        </Appear>
      ) : null}

      <Text variant="tituloM">Ajustes</Text>
      <View style={styles.group}>
        <SettingRow icon="notifications-outline" label="Recordatorio" value={reminder} onPress={() => router.push('/profile/reminder')} />
        <SettingRow icon="radio-button-on-outline" label="Meta semanal" value={`${p.weeklyGoal} días`} onPress={() => setPicker('goal')} />
        <SettingRow
          icon="barbell-outline"
          label="Unidades"
          value={p.unit}
          onPress={() => {
            const unit = p.unit === 'kg' ? 'lb' : 'kg';
            setDisplayUnit(unit);
            update({ unit });
          }}
        />
        <SettingRow
          icon="timer-outline"
          label="Descanso por defecto"
          value={formatClock(p.restDefaultSec)}
          onPress={() => setPicker('rest')}
          last
        />
      </View>

      <Text variant="tituloM">Tus datos</Text>
      <View style={styles.group}>
        <SettingRow
          icon="scale-outline"
          label="Peso corporal"
          value={formatKg(p.bodyWeightKg)}
          onPress={() => router.push('/profile/weight')}
        />
        <SettingRow icon="download-outline" label="Exportar copia" value="Archivo" onPress={() => router.push('/profile/data')} />
        <SettingRow
          icon="information-circle-outline"
          label="Sobre Brio"
          value={APP_VERSION}
          onPress={() => router.push('/profile/about')}
          last
        />
      </View>

      {picker ? (
        <NumberPicker
          visible
          title={picker === 'goal' ? 'Meta semanal (días)' : 'Descanso por defecto'}
          value={picker === 'goal' ? p.weeklyGoal : p.restDefaultSec}
          step={picker === 'goal' ? 1 : 15}
          min={picker === 'goal' ? 2 : 15}
          quick={picker === 'goal' ? [-1, 1] : [-30, 30, 60]}
          format={picker === 'goal' ? (v) => `${v} días` : formatClock}
          onClose={() => setPicker(null)}
          onSubmit={(v) => {
            update(picker === 'goal' ? { weeklyGoal: Math.min(6, Math.max(2, v)) } : { restDefaultSec: v });
            setPicker(null);
          }}
        />
      ) : null}
    </Screen>
  );
}

function SettingRow({
  icon,
  label,
  value,
  onPress,
  last,
}: {
  icon: IconName;
  label: string;
  value: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.setting, !last && styles.divider, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={20} color={colors.textoSecundario} />
      <Text variant="cuerpoFuerte" style={styles.flex}>
        {label}
      </Text>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        {value}
      </Text>
      <Ionicons name="chevron-forward" size={16} color={colors.textoSecundario} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flex: { flex: 1, gap: 2 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.principal, alignItems: 'center', justifyContent: 'center' },
  group: {
    borderRadius: radius.l,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
    paddingHorizontal: space.l,
  },
  setting: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 52 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.borde },
});
