const Constants = {
  expoVersion: '1.0.0',
  appVersion: '1.0.0',
  appBuildVersion: '1',
  platform: {
    ios: {
      buildNumber: '1',
      bundleIdentifier: 'com.example.app',
    },
    android: {
      versionCode: 1,
      packageName: 'com.example.app',
    },
  },
  manifest: {
    name: 'Test App',
    slug: 'test-app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
  },
  executionEnvironment: 'standalone',
  statusBarHeight: 0,
  systemFonts: [],
  isDevice: true,
  deviceName: 'Test Device',
  deviceYearClass: 2020,
  isDebug: false,
  isDetached: false,
  isEmbeddedLaunch: false,
  isHeadless: false,
  isLegacy: false,
  linkingUri: 'exp://192.168.1.100:19000/--/',
  debugMode: false,
  nativeAppVersion: '1.0.0',
  nativeBuildVersion: '1',
};
module.exports = Constants;
module.exports.default = Constants;