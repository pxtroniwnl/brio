import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrioAvatar } from '@/ui/components/BrioAvatar';
import { Button } from '@/ui/components/Button';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

export default function Cover() {
  return (
    <Screen
      scroll={false}
      footer={
        <>
          <Button label="Empezar" onPress={() => router.push('/onboarding/experience')} />
          <Text variant="etiqueta" color={colors.textoSecundario} style={styles.center}>
            Gratis. Tus datos se quedan en tu teléfono.
          </Text>
        </>
      }
    >
      <View style={styles.hero}>
        <View style={styles.halo}>
          <BrioAvatar size={150} mood="conGanas" />
        </View>
        <Text variant="cifra" style={[styles.center, styles.logo]}>
          Brio
        </Text>
        <Text color={colors.textoSecundario} style={styles.center}>
          Tu compañero para no soltar el gym. Anota en segundos y mira cómo avanzas.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.l },
  halo: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  logo: { fontSize: 48, lineHeight: 54 },
});
