import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, touch } from '../tokens';
import { Text } from './Text';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Circular outlined icon button (back, close, pause, edit) from the Figma headers. */
export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={20} color={colors.texto} />
    </Pressable>
  );
}

/** "‹  Title" header of pushed screens, with an optional right element. */
export function Header({ title, right, onBack }: { title: string; right?: ReactNode; onBack?: () => void }) {
  return (
    <View style={styles.row}>
      <IconButton icon="chevron-back" label="Volver" onPress={onBack ?? (() => router.back())} />
      <Text variant="tituloM" style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
  icon: {
    width: touch,
    height: touch,
    borderRadius: touch / 2,
    borderWidth: 1,
    borderColor: colors.borde,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
