// Sentry's Expo config wraps Expo's default one and adds debug IDs for source maps.
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

const config = getSentryExpoConfig(__dirname);
config.resolver.sourceExts.push('sql'); // Drizzle migrations
config.resolver.assetExts.push('wasm'); // expo-sqlite on web

module.exports = config;
