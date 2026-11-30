import { router } from 'expo-router';
import { StyleSheet, Switch, View } from 'react-native';

import { formatTime } from '@/domain/week';
import { DEFAULT_PROFILE, useOnboarding } from '@/features/onboarding/store';
import { StepLayout } from '@/features/onboarding/StepLayout';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { StepButton } from '@/ui/components/Stepper';
import { TimeField } from '@/ui/components/TimeField';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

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
      segments={4}
      cheer={reminder.days.length + reminder.time}
      brio={{ kind: 'ask', text: 'Yo te aviso a tu hora para que no se te pase.' }}
      question="¿Cuándo sueles ir al gym?"
      cta="Terminar"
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
      <Card bordered style={styles.row}>
        <StepButton size={48} round text="–" a11y="Menos 15 minutos" onPress={() => set({ time: addMinutes(reminder.time, -15) })} />
        <TimeField label="Hora del recordatorio" value={reminder.time} format={formatTime} onChange={(time) => set({ time })} />
        <StepButton size={48} round text="+" a11y="Más 15 minutos" onPress={() => set({ time: addMinutes(reminder.time, 15) })} />
      </Card>
      <Text variant="tituloM">Días</Text>
      <View style={styles.days}>
        {WEEKDAYS.map((label, d) => (
          <Chip key={label} size={44} round label={label} selected={reminder.days.includes(d)} onPress={() => toggleDay(d)} />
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
          accessibilityLabel="Avisarme 15 minutos antes"
          value={reminder.minutesBefore > 0}
          onValueChange={(on) => set({ minutesBefore: on ? 15 : 0 })}
          trackColor={{ true: colors.principal, false: colors.destacado }}
          thumbColor={reminder.minutesBefore > 0 ? colors.sobrePrincipal : colors.texto}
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
