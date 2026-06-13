const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// expo-sqlite 16 uses WebAssembly (.wasm) for its web worker.
config.resolver.assetExts = [...config.resolver.assetExts, 'wasm'];

// react-native-svg's "react-native" field points to src/index.ts, but Metro
// fails to resolve relative .tsx imports within that TypeScript source tree.
// Force Metro to use the pre-compiled CommonJS output instead.
const svgSrcRoot = path.resolve(__dirname, 'node_modules/react-native-svg/src');
const svgLibRoot = path.resolve(__dirname, 'node_modules/react-native-svg/lib/commonjs');

const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Rewrite any import FROM inside react-native-svg/src that targets ./xml
  // (or any other relative path that fails to resolve as .tsx) to the
  // compiled JS equivalent in lib/commonjs.
  if (
    context.originModulePath.startsWith(svgSrcRoot) &&
    moduleName.startsWith('./')
  ) {
    const relative = moduleName.slice(2); // strip "./"
    const candidate = path.join(svgLibRoot, relative + '.js');
    try {
      require.resolve(candidate);
      return { filePath: candidate, type: 'sourceFile' };
    } catch {
      // fall through — let Metro handle it normally
    }
  }
  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
