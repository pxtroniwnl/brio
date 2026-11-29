import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { colors, fonts } from '@/ui/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];
/** Active tab: dark icon on a yellow pill, as in the Figma tab bar. */
const icon = (name: IconName) =>
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return (
      <View style={[styles.pill, focused && { backgroundColor: colors.principal }]}>
        <Ionicons name={name} size={22} color={focused ? colors.sobrePrincipal : (color as string)} />
      </View>
    );
  };

const styles = StyleSheet.create({
  pill: { width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.fondo },
        tabBarStyle: { backgroundColor: colors.superficie, borderTopColor: colors.borde, height: 80, paddingTop: 8 },
        tabBarActiveTintColor: colors.principal,
        tabBarInactiveTintColor: colors.textoSecundario,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="routines" options={{ title: 'Rutinas', tabBarIcon: icon('list-outline') }} />
      <Tabs.Screen name="progress" options={{ title: 'Progreso', tabBarIcon: icon('analytics-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
