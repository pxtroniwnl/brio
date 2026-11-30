import { router } from 'expo-router';
import { Linking, Pressable } from 'react-native';

import { APP_VERSION } from '@/features/profile/labels';
import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors } from '@/ui/tokens';

/** "Sobre Brio": version, sources and licenses. Long-press the version for the testers' stats screen. */
export default function About() {
  return (
    <Screen>
      <Header title="Sobre Brio" />
      <BrioAvatar size={90} mood="feliz" />
      <Pressable onLongPress={() => router.push('/profile/stats')} accessibilityHint="Mantén presionado para ver las estadísticas de prueba">
        <Text variant="tituloL">Brio {APP_VERSION}</Text>
      </Pressable>
      <Text color={colors.textoSecundario}>Gratis y sin cuentas. Tus entrenos y tus datos nunca salen del teléfono; si la app falla, solo se envía un reporte técnico anónimo del error para arreglarlo.</Text>
      <Card bordered>
        <Text variant="cuerpoFuerte">Ejercicios</Text>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          Textos de hasaneyldrm/exercises-dataset (licencia MIT). Fotos de yuhonas/free-exercise-db (dominio público, Unlicense). Las animaciones de Gym visual no se incluyen.
        </Text>
      </Card>
      <Card bordered onPress={() => Linking.openURL('https://strengthlevel.com/strength-standards')}>
        <Text variant="cuerpoFuerte">Estándares de fuerza</Text>
        <Text variant="etiqueta" color={colors.textoSecundario}>
          Mapa de fuerza calibrado con las tablas de Strength Level (más de 7 millones de levantamientos). Toca para ver la fuente.
        </Text>
      </Card>
    </Screen>
  );
}
