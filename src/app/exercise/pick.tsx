import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseThumb } from '@/features/exercises/ExerciseThumb';
import { useRoutineDraft } from '@/features/routines/draft';
import { useSession } from '@/features/session/store';
import { CATEGORIES, searchExercises } from '@/persistence/repos/exerciseRepo';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { EdgeFade } from '@/ui/components/EdgeFade';
import { Header } from '@/ui/components/Header';
import { ScreenBackground } from '@/ui/components/ScreenBackground';
import { Text } from '@/ui/components/Text';
import { colors, fonts, radius, space } from '@/ui/tokens';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Frame "5d · Agregar ejercicio". `for` = routine (edit draft) or session (workout in progress). */
export default function PickExercises() {
  const { for: target } = useLocalSearchParams<{ for?: 'routine' | 'session' }>();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todos');
  const [selected, setSelected] = useState<string[]>([]);
  const results = useMemo(() => searchExercises(query, category), [query, category]);
  const addToSession = useSession((s) => s.addExercise);
  const addToRoutine = useRoutineDraft((s) => s.add);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const confirm = () => {
    if (target === 'session') selected.forEach(addToSession);
    else addToRoutine(selected);
    router.back();
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenBackground />
      <View style={styles.top}>
        <Header title="Agregar ejercicio" />
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textoSecundario} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar ejercicio"
            placeholderTextColor={colors.textoSecundario}
            style={styles.input}
            accessibilityLabel="Buscar ejercicio"
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {Object.keys(CATEGORIES).map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
      </View>
      <View style={styles.listWrap}>
        <FlatList
          data={results}
          keyExtractor={(e) => e.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          ListFooterComponent={
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push({ pathname: '/exercise/new', params: { for: target ?? 'routine' } })}
            >
              <Text variant="cuerpoFuerte" color={colors.principal}>
                ¿No está? Crea tu propio ejercicio
              </Text>
            </Pressable>
          }
          renderItem={({ item }) => {
            const on = selected.includes(item.id);
            return (
              <View style={[styles.item, on && styles.itemOn]}>
                <ExerciseThumb id={item.id} size={48} />
                <Pressable
                  style={styles.flex}
                  accessibilityRole="button"
                  accessibilityHint="Ver cómo se hace"
                  onPress={() =>
                    router.push({ pathname: '/exercise/[id]', params: { id: item.id, from: target === 'session' ? 'session' : 'routine' } })
                  }
                >
                  <Text variant="cuerpoFuerte">{item.name}</Text>
                  <Text variant="etiqueta" color={colors.textoSecundario}>
                    {capitalize(item.bodyPart)} · {item.equipment}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`Elegir ${item.name}`}
                  hitSlop={10}
                  onPress={() => toggle(item.id)}
                  style={[styles.check, on && styles.checkOn]}
                >
                  {on ? <Ionicons name="checkmark" size={18} color={colors.sobrePrincipal} /> : null}
                </Pressable>
              </View>
            );
          }}
        />
        <EdgeFade edge="top" height={20} />
        <EdgeFade edge="bottom" height={32} />
      </View>
      <View style={styles.footer}>
        <Button
          label={selected.length === 1 ? 'Agregar 1 ejercicio' : `Agregar ${selected.length} ejercicios`}
          disabled={selected.length === 0}
          onPress={confirm}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.fondo },
  listWrap: { flex: 1 },
  top: { padding: space.xl, paddingTop: space.xxl, gap: space.l },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    height: 50,
    paddingHorizontal: space.l,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  input: { flex: 1, color: colors.texto, fontFamily: fonts.medium, fontSize: 15 },
  chips: { gap: space.s },
  list: { paddingHorizontal: space.xl, gap: space.s, paddingBottom: space.xxl },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    padding: space.l,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.borde,
    backgroundColor: colors.superficie,
  },
  itemOn: { borderColor: colors.principal, borderWidth: 1.5 },
  flex: { flex: 1, gap: 2 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.textoSecundario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.principal, borderColor: colors.principal },
  footer: { paddingHorizontal: space.xl, paddingBottom: space.s },
});
