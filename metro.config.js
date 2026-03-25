const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

// your metro modifications
config.resolver.unstable_enablePackageExports = true;

// Ensure proper handling of ESM packages for web
config.resolver.unstable_conditionNames = ['browser', 'require', 'react-native'];

module.exports = withUniwindConfig(config, {
    // relative path to your global.css file (from previous step)
    cssEntryFile: './global.css',
    // (optional) path where we gonna auto-generate typings
    // defaults to project's root
    dtsFile: './uniwind-types.d.ts'
});