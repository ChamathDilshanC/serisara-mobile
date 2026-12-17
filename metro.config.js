const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);
// The browser version of SQLite.
config.resolver.assetExts.push('wasm');

module.exports = withNativeWind(config, { input: './global.css' });
