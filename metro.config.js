const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);
// The browser version of SQLite.
config.resolver.assetExts.push('wasm');

// Builds without a key leave these libraries out. Together they are a third of the JavaScript.
const unused = new Set([
  ...(process.env.EXPO_PUBLIC_SENTRY_DSN ? [] : ['@sentry/react-native']),
  ...(process.env.EXPO_PUBLIC_POSTHOG_KEY ? [] : ['posthog-react-native']),
]);
config.resolver.resolveRequest = (context, name, platform) =>
  unused.has(name) ? { type: 'empty' } : context.resolveRequest(context, name, platform);

module.exports = withNativeWind(config, { input: './global.css' });
