import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space } from '../tokens';

interface Props {
  children: ReactNode;
  /** Pinned at the bottom, outside the scroll (primary buttons). */
  footer?: ReactNode;
  scroll?: boolean;
}

export function Screen({ children, footer, scroll = true }: Props) {
  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill]}>{children}</View>
  );
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {body}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.fondo },
  fill: { flex: 1 },
  content: { padding: space.xl, paddingTop: space.xxl, gap: space.l },
  footer: { paddingHorizontal: space.xl, paddingBottom: space.s, gap: space.s },
});
