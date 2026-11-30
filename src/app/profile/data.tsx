import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { type ImportPreview, previewCsvImport } from '@/features/profile/importCsv';
import { rescheduleReminders } from '@/features/profile/reminders';
import { setDisplayUnit } from '@/domain/workout';
import { useOnboarding } from '@/features/onboarding/store';
import { useSession } from '@/features/session/store';
import { exportAll, importAll } from '@/persistence/repos/backupRepo';
import { getProfile } from '@/persistence/repos/profileRepo';
import { toast } from '@/ui/motion/Toast';
import { setKv } from '@/persistence/repos/rewardsRepo';
import { BrioTip } from '@/ui/components/BrioTip';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Header } from '@/ui/components/Header';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { colors, space } from '@/ui/tokens';

async function pickText(types: string[]): Promise<string | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: types, copyToCacheDirectory: true });
  return r.canceled ? null : new File(r.assets[0].uri).textSync();
}

/** Backup and import (PRD stories 12 and 13). Reached from Perfil → "Exportar copia". */
export default function DataScreen() {
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const exportCopy = async () => {
    const date = new Date().toISOString().slice(0, 10);
    const file = new File(Paths.cache, `brio-respaldo-${date}.json`);
    if (file.exists) file.delete();
    file.create();
    file.write(JSON.stringify(exportAll()));
    setKv('lastExportAt', Date.now());
    void rescheduleReminders();
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Guardar copia de Brio' });
    setMessage('Copia lista. Guárdala en tu nube o envíatela por correo.');
  };

  const restore = async () => {
    const text = await pickText(['application/json', '*/*']);
    if (!text) return;
    Alert.alert('¿Restaurar copia?', 'Esto reemplaza todos los datos de este teléfono.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Restaurar',
        style: 'destructive',
        onPress: () => {
          try {
            importAll(JSON.parse(text));
            // Refresh what lives in memory so the restored data shows right away.
            const profile = getProfile();
            setDisplayUnit(profile?.unit ?? 'kg');
            useSession.getState().resume();
            useOnboarding.setState({ done: profile !== null });
            void rescheduleReminders();
            toast('Copia restaurada');
            setMessage('Listo, tus datos están de vuelta.');
          } catch (e) {
            setMessage((e as Error).message || 'No pude leer ese archivo.');
          }
        },
      },
    ]);
  };

  const importCsv = async () => {
    try {
      const text = await pickText(['text/csv', 'text/comma-separated-values', 'text/plain', '*/*']);
      if (text) setPreview(previewCsvImport(text));
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <Screen>
      <Header title="Tus datos" />
      <BrioTip text="Todo vive en tu teléfono. Guarda una copia de vez en cuando por si lo cambias." mood="feliz" />
      <Card bordered>
        <Text variant="tituloM">Exportar copia</Text>
        <Text color={colors.textoSecundario}>Un archivo con todo tu historial, rutinas y logros.</Text>
        <Button label="Exportar copia" onPress={exportCopy} />
      </Card>
      <Card bordered>
        <Text variant="tituloM">Restaurar copia</Text>
        <Text color={colors.textoSecundario}>Trae un archivo de Brio. Reemplaza lo que hay en este teléfono.</Text>
        <Button label="Elegir archivo" variant="outline" onPress={restore} />
      </Card>
      <Card bordered>
        <Text variant="tituloM">Importar de Hevy o Strong</Text>
        <Text color={colors.textoSecundario}>Usa el CSV que exportan esas apps. Cuenta para récords y mapa, no para la llama ni rachas pasadas.</Text>
        <Button label="Elegir CSV" variant="outline" onPress={importCsv} />
      </Card>
      {preview ? (
        <Card color={colors.principal}>
          <Text variant="tituloM" color={colors.sobrePrincipal}>
            {preview.format === 'hevy' ? 'Hevy' : 'Strong'}: {preview.sessions} sesiones y {preview.exercises} ejercicios
          </Text>
          <Text color={colors.sobrePrincipal}>
            {preview.duplicates ? `${preview.duplicates} sesiones ya existen y no se duplicarán. ` : ''}
            {preview.unmatched.length ? `${preview.unmatched.length} ejercicios no los conozco; los creo como propios.` : 'Reconozco todos los ejercicios.'}
          </Text>
          <View style={styles.row}>
            <Button label="Cancelar" variant="outline" height={46} style={styles.flex} onPress={() => setPreview(null)} />
            <Button
              label="Importar"
              height={46}
              style={[styles.flex, styles.dark]}
              disabled={preview.sessions === 0}
              onPress={() => {
                preview.run();
                setMessage(`Importé ${preview.sessions} sesiones.`);
                setPreview(null);
              }}
            />
          </View>
        </Card>
      ) : null}
      {message ? <Text color={colors.cielo}>{message}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.s },
  flex: { flex: 1 },
  dark: { backgroundColor: colors.sobrePrincipal },
});
