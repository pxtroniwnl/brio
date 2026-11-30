import * as Sentry from '@sentry/react-native';
import { Platform } from 'react-native';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

/**
 * Crash reports for the tester builds (ADR 0012). Only release builds with a DSN send anything:
 * no personal data, no screenshots or replays, no performance traces.
 */
export const monitoringEnabled = !__DEV__ && Platform.OS !== 'web' && !!dsn;

Sentry.init({
  dsn,
  enabled: monitoringEnabled,
  sendDefaultPii: false,
  tracesSampleRate: 0,
  attachScreenshot: false,
  attachViewHierarchy: false,
  // Breadcrumbs can carry typed text (names, notes): keep only navigation and app lifecycle.
  beforeBreadcrumb: (b) => (b.category === 'navigation' || b.category === 'app.lifecycle' ? b : null),
});

export const reportError = (error: unknown) => {
  if (monitoringEnabled) Sentry.captureException(error);
};

export const wrapRoot = Sentry.wrap;
