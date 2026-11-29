import { router } from 'expo-router';
import { Alert } from 'react-native';

import { getActiveSession } from '@/persistence/repos/sessionRepo';

import { useSession } from './store';

/** Opens the workout in progress without resetting it (current exercise, rest, pause). */
export function continueWorkout(): void {
  if (!useSession.getState().session) useSession.getState().resume();
  router.push('/session/active');
}

/**
 * Starts a workout with `start`, unless one is already in progress: then asks whether to
 * continue it or discard it, so no session is left unfinished forever.
 */
export function beginWorkout(start: () => void): void {
  const inMemory = useSession.getState().session;
  if (!inMemory && !getActiveSession()) {
    start();
    router.push('/session/active');
    return;
  }
  Alert.alert('Tienes un entreno en curso', '¿Lo continúas o empiezas uno nuevo?', [
    { text: 'Continuar el actual', onPress: continueWorkout },
    {
      text: 'Descartar y empezar',
      style: 'destructive',
      onPress: () => {
        if (!useSession.getState().session) useSession.getState().resume();
        useSession.getState().discard();
        start();
        router.push('/session/active');
      },
    },
    { text: 'Cancelar', style: 'cancel' },
  ]);
}
