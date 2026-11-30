import { displayToKg, formatKg, kgToDisplay } from '@/domain/workout';
import { addBodyFat, addBodyWeight, getProfile, listBodyWeights, setHeight } from '@/persistence/repos/profileRepo';
import { setKv } from '@/persistence/repos/rewardsRepo';
import { NumberPicker } from '@/ui/components/NumberPicker';
import { toast } from '@/ui/motion/Toast';

import { rescheduleReminders } from '../profile/reminders';
import { formatPct } from './format';

export type BodyEntryKind = 'weight' | 'fat' | 'height';

/** One sheet to log weight, measured body fat or height (used on Home and the body screen). */
export function BodyEntrySheet({ kind, onClose, onSaved }: { kind: BodyEntryKind; onClose: () => void; onSaved: () => void }) {
  const p = getProfile();
  const lastFat = [...listBodyWeights()].reverse().find((e) => e.fatPct !== null || e.fatEstPct !== null);
  const config = {
    weight: { title: 'Tu peso hoy', value: kgToDisplay(p?.bodyWeightKg || 70), step: 0.1, min: 30, max: 660, quick: [-0.5, 0.5], format: (v: number) => formatKg(displayToKg(v)) },
    fat: {
      title: '% de grasa medido (báscula, pliegues, DEXA)',
      value: Math.round((lastFat?.fatPct ?? lastFat?.fatEstPct ?? 20) * 10) / 10,
      step: 0.1,
      min: 3,
      max: 70,
      quick: [-1, -0.5, 0.5, 1],
      format: formatPct,
    },
    height: {
      title: 'Tu altura',
      value: p?.heightCm ?? 170,
      step: 1,
      min: 120,
      max: 230,
      quick: [-5, 5],
      format: (v: number) => `${v} cm`,
    },
  }[kind];

  const save = (v: number) => {
    if (kind === 'weight') {
      addBodyWeight(Math.round(displayToKg(v) * 10) / 10);
      setKv('lastWeightAt', Date.now());
      void rescheduleReminders();
      toast('Peso registrado');
    } else if (kind === 'fat') {
      addBodyFat(Math.round(Math.min(70, v) * 10) / 10);
      toast('% de grasa registrado');
    } else {
      setHeight(Math.round(Math.min(230, v)));
      toast('Altura guardada');
    }
    onSaved();
    onClose();
  };

  return (
    <NumberPicker
      visible
      title={config.title}
      value={config.value}
      step={config.step}
      min={config.min}
      max={config.max}
      quick={config.quick}
      format={config.format}
      onClose={onClose}
      onSubmit={save}
    />
  );
}
