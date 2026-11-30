import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThumbStrip } from '@/features/exercises/ThumbStrip';
import { applyTemplate, TEMPLATES } from '@/features/routines/templates';
import { Badge } from '@/ui/components/Badge';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { Appear } from '@/ui/motion/Appear';
import { toast } from '@/ui/motion/Toast';
import { colors, space } from '@/ui/tokens';

/** Starter plans, offered only when the person asks for them (Crear → plantillas). */
export default function Templates() {
  return (
    <Screen>
      <Header title="Plantillas" />
      <Text color={colors.textoSecundario}>Rutinas listas para empezar. Las puedes editar después.</Text>
      {TEMPLATES.map((t, i) => (
        <Appear key={t.id} index={i + 1}>
          <Card bordered style={styles.card}>
            <View style={styles.head}>
              <View style={styles.flex}>
                <Text variant="tituloM">{t.name}</Text>
                <Text variant="etiqueta" color={colors.textoSecundario}>
                  {t.routines.length} rutinas · {t.days} días por semana
                </Text>
              </View>
              <Badge label={t.level} color={t.level === 'Principiante' ? colors.cielo : colors.coral} />
            </View>
            {t.routines.map((r) => (
              <View key={r.name} style={styles.routine}>
                <Text variant="cuerpoFuerte" style={styles.flex}>
                  {r.name}
                </Text>
                <ThumbStrip ids={r.exercises.map((e) => e.exerciseId)} size={30} max={4} />
              </View>
            ))}
            <Button
              label="Usar esta plantilla"
              icon="add"
              height={48}
              onPress={() => {
                const added = applyTemplate(t);
                toast(added ? `${added} rutinas agregadas` : 'Ya tenías estas rutinas');
                router.dismissTo('/routines');
              }}
            />
          </Card>
        </Appear>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.m },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flex: { flex: 1 },
  routine: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: 4 },
});
