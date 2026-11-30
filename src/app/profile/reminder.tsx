import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import type { Profile, Reminder } from '@/domain/types';
import { formatTime } from '@/domain/week';
import { enableReminders, rescheduleReminders } from '@/features/profile/reminders';
import { getProfile, saveProfile } from '@/persistence/repos/profileRepo';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { StepButton } from '@/ui/components/Stepper';
import { TimeField } from '@/ui/components/TimeField';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DEFAULT: Reminder = { time: '18:30', days: [0, 2, 4], minutesBefore: 15 };

function addMinutes(hhmm: string, delta: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (((h * 60 + m + delta) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** Reminder settings, same controls as survey step 1d plus an on/off switch (PRD: "se puede apagar"). */
export default function ReminderSettings() {
  const [profile] = useState<Profile>(() => getProfile()!);
  const [on, setOn] = useState(profile.reminder !== null);
  const [r, setR] = useState<Reminder>(profile.reminder ?? DEFAULT);
  const toggleDay = (d: number) => setR({ ...r, days: r.days.includes(d) ? r.days.filter((x) => x !== d) : [...r.days, d].sort() });
  const save = () => {
    saveProfile({ ...profile, reminder: on && r.days.length ? r : null });
    void (on ? enableReminders() : rescheduleReminders());
    router.back();
  };

  return (
    <Screen footer={<Button label="Guardar" onPress={save} />}>
      <Header title="Recordatorio" />
      <Card bordered style={styles.row}>
        <View style={styles.flex}>
          <Text variant="cuerpoFuerte">Avisarme para ir al gym</Text>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Solo los días que te faltan para tu meta. Máximo uno al día.
          </Text>
        </View>
        <Switch value={on} onValueChange={setOn} trackColor={{ true: colors.principal, false: colors.destacado }} thumbColor={on ? colors.sobrePrincipal : colors.texto} accessibilityLabel="Recordatorio encendido" />
      </Card>
      {on ? (
        <>
          <Card bordered style={styles.row}>
            <StepButton size={48} round text="–" a11y="Menos 15 minutos" onPress={() => setR({ ...r, time: addMinutes(r.time, -15) })} />
            <TimeField label="Hora del recordatorio" value={r.time} format={formatTime} onChange={(time) => setR({ ...r, time })} />
            <StepButton size={48} round text="+" a11y="Más 15 minutos" onPress={() => setR({ ...r, time: addMinutes(r.time, 15) })} />
          </Card>
          <Text variant="tituloM">Días</Text>
          <View style={styles.days}>
            {WEEKDAYS.map((label, d) => (
              <Chip key={label} size={44} round label={label} selected={r.days.includes(d)} onPress={() => toggleDay(d)} />
            ))}
          </View>
          <Card bordered style={styles.row}>
            <View style={styles.flex}>
              <Text variant="cuerpoFuerte">Avisarme 15 min antes</Text>
              <Text variant="etiqueta" color={colors.textoSecundario}>
                Un mensaje corto de Brio
              </Text>
            </View>
            <Switch
              value={r.minutesBefore > 0}
              onValueChange={(v) => setR({ ...r, minutesBefore: v ? 15 : 0 })}
              trackColor={{ true: colors.principal, false: colors.destacado }}
              thumbColor={r.minutesBefore > 0 ? colors.sobrePrincipal : colors.texto}
              accessibilityLabel="Avisarme 15 minutos antes"
            />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.m },
  flex: { flex: 1, gap: 2 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
});
