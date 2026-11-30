import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { type ComponentProps, useEffect } from 'react';
import { type ColorValue, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { colors, fonts } from '@/ui/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Tab icon whose yellow pill grows in with a spring when the tab gets focus. */
function TabIcon({ name, focused, color }: { name: IconName; focused: boolean; color: ColorValue }) {
  const on = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    on.value = withSpring(focused ? 1 : 0, { damping: 14, stiffness: 220 });
  }, [focused, on]);
  const pill = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ scaleX: 0.4 + on.value * 0.6 }] }));
  const icon = useAnimatedStyle(() => ({ transform: [{ translateY: -on.value * 1 }, { scale: 1 + on.value * 0.08 }] }));
  return (
    <Animated.View style={styles.wrap}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.pill, pill]} />
      <Animated.View style={icon}>
        <Ionicons name={focused ? (name.replace('-outline', '') as IconName) : name} size={22} color={focused ? colors.sobrePrincipal : (color as string)} />
      </Animated.View>
    </Animated.View>
  );
}

const tab = (name: IconName) =>
  function Icon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <TabIcon name={name} focused={focused} color={color} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        sceneStyle: { backgroundColor: colors.fondo },
        // Same color as the screens with no top border, so content fades into the bar instead of hitting a line.
        tabBarStyle: { backgroundColor: colors.fondo, borderTopWidth: 0, elevation: 0, height: 84, paddingTop: 8 },
        tabBarActiveTintColor: colors.principal,
        tabBarInactiveTintColor: colors.textoSecundario,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12, marginTop: 4 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: tab('home-outline') }} />
      <Tabs.Screen name="routines" options={{ title: 'Rutinas', tabBarIcon: tab('list-outline') }} />
      <Tabs.Screen name="progress" options={{ title: 'Progreso', tabBarIcon: tab('analytics-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: tab('person-outline') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 60, height: 34, alignItems: 'center', justifyContent: 'center' },
  pill: { borderRadius: 17, backgroundColor: colors.principal },
});
