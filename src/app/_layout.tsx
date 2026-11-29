import {
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_900Black,
  useFonts,
} from '@expo-google-fonts/figtree';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useOnboarding } from '@/features/onboarding/store';
import { useSession } from '@/features/session/store';
import { useDatabase } from '@/persistence/db/useDatabase';
import { getProfile } from '@/persistence/repos/profileRepo';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors } from '@/ui/tokens';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold, Figtree_900Black });
  const db = useDatabase();
  const done = useOnboarding((s) => s.done);

  useEffect(() => {
    if (!db.success || !fontsLoaded) return;
    useOnboarding.setState({ done: getProfile() !== null });
    useSession.getState().resume();
    void SplashScreen.hideAsync();
  }, [db.success, fontsLoaded]);

  if (db.error) {
    void SplashScreen.hideAsync();
    return (
      <Screen>
        <Text>No pude abrir tus datos: {db.error.message}</Text>
      </Screen>
    );
  }
  if (done === null) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.fondo } }}>
        <Stack.Protected guard={done}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="session/active" options={{ gestureEnabled: false }} />
          <Stack.Screen
            name="session/pick-exercise"
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'Agregar ejercicio',
              headerStyle: { backgroundColor: colors.fondo },
              headerTintColor: colors.texto,
            }}
          />
          <Stack.Screen name="session/summary" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!done}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
