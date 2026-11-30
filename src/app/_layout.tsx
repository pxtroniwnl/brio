import {
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_900Black,
  useFonts,
} from '@expo-google-fonts/figtree';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';

import { setDisplayUnit } from '@/domain/workout';
import { reportError, wrapRoot } from '@/features/monitoring/sentry';
import { useOnboarding } from '@/features/onboarding/store';
import { rescheduleReminders } from '@/features/profile/reminders';
import { useSession } from '@/features/session/store';
import { useDatabase } from '@/persistence/db/useDatabase';
import { getProfile } from '@/persistence/repos/profileRepo';
import { BrioTip } from '@/ui/components/BrioTip';
import { Button } from '@/ui/components/Button';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { ToastHost } from '@/ui/motion/Toast';
import { colors } from '@/ui/tokens';

void SplashScreen.preventAutoHideAsync();

/** Any render error lands here instead of a blank screen; the data is safe in SQLite, so retrying is enough. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => reportError(error), [error]);
  return (
    <Screen footer={<Button label="Reintentar" onPress={() => void retry()} />}>
      <BrioTip mood="teExtrana" text="Algo se trabó, pero tus entrenos están a salvo. Toca reintentar." />
      {__DEV__ ? <Text>{error.message}</Text> : null}
    </Screen>
  );
}

function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold, Figtree_900Black });
  const db = useDatabase();
  const done = useOnboarding((s) => s.done);

  useEffect(() => {
    // A font failure must not leave the app on the splash: fall back to system fonts.
    if (!db.success || (!fontsLoaded && !fontError)) return;
    const profile = getProfile();
    setDisplayUnit(profile?.unit ?? 'kg');
    useOnboarding.setState({ done: profile !== null });
    void rescheduleReminders();
    useSession.getState().resume();
    void SplashScreen.hideAsync();
  }, [db.success, fontsLoaded, fontError]);

  if (db.error) {
    reportError(db.error);
    void SplashScreen.hideAsync();
    return (
      <Screen>
        <Text>No pude abrir tus datos: {db.error.message}</Text>
      </Screen>
    );
  }
  if (done === null) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.fondo }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.fondo }, animation: 'slide_from_right', animationDuration: 280 }}>
        <Stack.Protected guard={done}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="session/active" options={{ gestureEnabled: false }} />
          <Stack.Screen name="rewards/complete" options={{ gestureEnabled: false, animation: "fade" }} />
          <Stack.Screen name="rewards/level" options={{ gestureEnabled: false, animation: "fade" }} />
          <Stack.Screen name="achievements" />
          <Stack.Screen name="history" />
          <Stack.Screen name="exercise/[id]" />
          <Stack.Screen name="exercise/pick" />
          <Stack.Screen name="exercise/new" />
          <Stack.Screen name="routines/[id]" />
          <Stack.Screen name="routines/edit" />
          <Stack.Screen name="routines/templates" />
          <Stack.Screen name="progress/map" />
          <Stack.Screen name="progress/muscle/[id]" />
          <Stack.Screen name="progress/exercise/[id]" />
          <Stack.Screen name="profile/edit" />
          <Stack.Screen name="profile/weight" />
          <Stack.Screen name="profile/reminder" />
          <Stack.Screen name="profile/data" />
          <Stack.Screen name="profile/about" />
          <Stack.Screen name="profile/stats" />
          <Stack.Screen name="session/summary" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!done}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
      </Stack>
      <ToastHost />
    </GestureHandlerRootView>
  );
}

export default wrapRoot(RootLayout);
