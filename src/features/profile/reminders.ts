import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { trainedDaysThisWeek, weekStart } from '@/domain/week';
import { getProfile } from '@/persistence/repos/profileRepo';
import { getKv } from '@/persistence/repos/rewardsRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';

const DAY = 24 * 3600 * 1000;
const MONTH = 30 * DAY;
const GYM_LINES = ['Hoy toca gym. ¿Vamos?', 'Tu llama te espera. ¡Dale!', 'Un entreno más y la semana se ve bonita.', 'Es tu hora de gym. Te acompaño.'];

/**
 * Re-schedules Brio's local notifications (PRD story 7 + monthly export and weight reminders):
 * gym reminders only on chosen days while the week's goal is not met, at most one per day.
 */
export async function rescheduleReminders(now = Date.now()): Promise<void> {
  if (Platform.OS === 'web') return; // scheduled notifications do not exist on web
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;
  // Keep a running rest-timer alarm; replace everything else.
  for (const n of await Notifications.getAllScheduledNotificationsAsync())
    if (n.content.data?.kind !== 'rest') await Notifications.cancelScheduledNotificationAsync(n.identifier);
  const profile = getProfile();
  if (!profile) return;

  const r = profile.reminder;
  if (r && r.days.length) {
    const [h, m] = r.time.split(':').map(Number);
    const sessions = getFinishedSessionsSince(weekStart(now));
    const metThisWeek = trainedDaysThisWeek(sessions, now).size >= profile.weeklyGoal;
    const today = new Date(now);
    for (let offset = 0; offset < 7; offset++) {
      const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, h, m);
      const at = day.getTime() - r.minutesBefore * 60000;
      const weekday = (day.getDay() + 6) % 7;
      if (at <= now || !r.days.includes(weekday)) continue;
      if (metThisWeek && weekStart(at) === weekStart(now)) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Brio', body: GYM_LINES[offset % GYM_LINES.length] },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
      });
    }
  }

  const lastExport = getKv<number>('lastExportAt', getKv<number>('installedAt', now));
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Brio', body: 'Guarda una copia de tus entrenos: Perfil → Exportar copia.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: Math.max(now + DAY, lastExport + MONTH) },
  });
  const lastWeight = getKv<number>('lastWeightAt', now);
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Brio', body: '¿Cuánto pesas hoy? Actualízalo en Perfil para que tu mapa de fuerza sea justo.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: Math.max(now + DAY, lastWeight + MONTH) },
  });
}

/** Android 13+ only shows the permission prompt once a channel exists; it is also where rest and reminders vibrate. */
async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Descanso y recordatorios',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 150, 250],
  });
}

/** Asks for permission (once) and schedules. */
export async function enableReminders(): Promise<void> {
  await ensureChannel();
  const p = await Notifications.getPermissionsAsync();
  if (!p.granted && p.canAskAgain) await Notifications.requestPermissionsAsync();
  await rescheduleReminders();
}
