import { router } from 'expo-router';
import { StyleSheet, Switch, View } from 'react-native';

import { DEFAULT_PROFILE, useOnboarding } from '@/features/onboarding/store';
import { StepLayout } from '@/features/onboarding/StepLayout';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { Stepper } from '@/ui/components/Stepper';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** "18:30" → "6:30 pm" */
function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

function addMinutes(hhmm: string, delta: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (((h * 60 + m + delta) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export default function ReminderStep() {
  const { draft, update } = useOnboarding();
  const reminder = draft.reminder ?? DEFAULT_PROFILE.reminder!;
  const set = (patch: Partial<typeof reminder>) => update({ reminder: { ...reminder, ...patch } });
  const toggleDay = (d: number) =>
    set({ days: reminder.days.includes(d) ? reminder.days.filter((x) => x !== d) : [...reminder.days, d].sort() });
  const next = () => router.push('/onboarding/body');

  return (
    <StepLayout
      step={4}
      bubble="Yo te aviso a tu hora para que no se te pase."
      question="¿Cuándo sueles ir al gym?"
      hint="Solo te aviso los días que te faltan para tu meta."
      canContinue={reminder.days.length > 0}
      onContinue={() => {
        update({ reminder });
        next();
      }}
      onSkip={() => {
        update({ reminder: null });
        next();
      }}
    >
      <Card style={styles.row}>
        <Text variant="cifra">{formatTime(reminder.time)}</Text>
        <Stepper
          label="hora"
          onMinus={() => set({ time: addMinutes(reminder.time, -15) })}
          onPlus={() => set({ time: addMinutes(reminder.time, 15) })}
        />
      </Card>
      <Text variant="etiqueta" color={colors.textoSecundario}>
        Días
      </Text>
      <View style={styles.days}>
        {WEEKDAYS.map((label, d) => (
          <Chip key={label} label={label} selected={reminder.days.includes(d)} onPress={() => toggleDay(d)} />
        ))}
      </View>
      <Card style={styles.row}>
        <View style={styles.flex}>
          <Text variant="cuerpoFuerte">Avisarme 15 min antes</Text>
          <Text variant="etiqueta" color={colors.textoSecundario}>
            Un mensaje corto de Brio, máximo uno al día.
          </Text>
        </View>
        <Switch
          accessibilityLabel="Avisarme 15 minutos antes"
          value={reminder.minutesBefore > 0}
          onValueChange={(on) => set({ minutesBefore: on ? 15 : 0 })}
          trackColor={{ true: colors.principal, false: colors.destacado }}
          thumbColor={colors.texto}
        />
      </Card>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  flex: { flex: 1, gap: space.xs },
});
