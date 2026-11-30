import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// In foreground the screen vibrates itself; the notification only matters in background.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let scheduledId: string | null = null;

/** Schedules a local notification so the phone vibrates when rest ends, even in background. */
export async function scheduleRestEnd(seconds: number): Promise<void> {
  if (Platform.OS === 'web') return; // web has no scheduled notifications; the screen still vibrates/updates
  await cancelRestEnd();
  // Permission is asked once at the end of the survey, never mid-workout.
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return; // Foreground haptics still work.
  scheduledId = await Notifications.scheduleNotificationAsync({
    content: { title: 'Brio', body: '¡Descanso listo! Vamos por la siguiente serie.', data: { kind: 'rest' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds },
  });
}

export async function cancelRestEnd(): Promise<void> {
  if (scheduledId) await Notifications.cancelScheduledNotificationAsync(scheduledId);
  scheduledId = null;
}

export const vibrateRestEnd = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
