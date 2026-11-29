import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/features/session/store';
import { searchExercises } from '@/persistence/repos/exerciseRepo';
import { Text } from '@/ui/components/Text';
import { colors, radius, space } from '@/ui/tokens';

export default function PickExercise() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchExercises(query), [query]);
  const addExercise = useSession((s) => s.addExercise);

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.search}>
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar: sentadilla, pecho, mancuerna…"
          placeholderTextColor={colors.textoSecundario}
          style={styles.input}
          accessibilityLabel="Buscar ejercicio"
        />
      </View>
      <FlatList
        data={results}
        keyExtractor={(e) => e.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text color={colors.textoSecundario}>No encontré ese ejercicio.</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              addExercise(item.id);
              router.back();
            }}
            style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
          >
            <Text variant="cuerpoFuerte">{item.name}</Text>
            <Text variant="etiqueta" color={colors.textoSecundario}>
              {item.target} · {item.equipment}
            </Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.fondo },
  search: { padding: space.xl, paddingBottom: space.s },
  input: {
    backgroundColor: colors.superficie,
    color: colors.texto,
    borderRadius: radius.m,
    paddingHorizontal: space.l,
    height: 48,
    fontFamily: 'Figtree_500Medium',
    fontSize: 15,
  },
  list: { paddingHorizontal: space.xl, gap: space.s, paddingBottom: space.xxl },
  item: { backgroundColor: colors.superficie, borderRadius: radius.m, padding: space.l, gap: 2 },
});
