import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space } from '../tokens';
import { EdgeFade } from './EdgeFade';
import { type BackgroundVariant, ScreenBackground } from './ScreenBackground';

interface Props {
  children: ReactNode;
  /** Pinned at the bottom, outside the scroll (primary buttons). */
  footer?: ReactNode;
  scroll?: boolean;
  /** Inside the tab navigator: the tab bar already handles the bottom safe area. */
  tab?: boolean;
  /** Palette gradient composition behind the screen. */
  background?: BackgroundVariant;
}

export function Screen({ children, footer, scroll = true, tab, background = 'default' }: Props) {
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.content, tab && styles.tabContent]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill]}>{children}</View>
  );
  return (
    <SafeAreaView style={styles.root} edges={tab ? ['top'] : ['top', 'bottom']}>
      <ScreenBackground variant={background} />
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Fades at both edges of the scroll area: content melts away instead of cutting off. */}
        <View style={styles.fill}>
          {body}
          <EdgeFade edge="top" height={24} />
          <EdgeFade edge="bottom" height={footer || tab ? 40 : 28} />
        </View>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.fondo },
  fill: { flex: 1 },
  content: { padding: space.xl, paddingTop: space.l, gap: space.l, paddingBottom: space.xxl },
  tabContent: { paddingBottom: space.xxl * 2 },
  footer: { paddingHorizontal: space.xl, paddingTop: space.xs, paddingBottom: space.s, gap: space.s },
});
