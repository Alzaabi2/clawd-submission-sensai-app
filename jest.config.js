module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|expo|@expo|@react-navigation|expo-video|expo-apple-authentication|expo-in-app-purchases|expo-dev-client|expo-font|expo-status-bar|expo-modules-core|expo-constants|expo-crypto|expo-linking|expo-web-browser|react-native-url-polyfill|@supabase|@react-native-google-signin|react-native-purchases|react-native-markdown-display)/)',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testMatch: ['**/__tests__/**/*.(js|jsx|ts|tsx)', '**/*.(test|spec).(js|jsx|ts|tsx)'],
  collectCoverageFrom: [
    '**/*.{js,jsx}',
    '!**/coverage/**',
    '!**/node_modules/**',
    '!**/babel.config.js',
    '!**/jest.setup.js'
  ],
  moduleNameMapper: {
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': '<rootDir>/__mocks__/fileMock.js',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^expo-video$': '<rootDir>/__mocks__/expo-video.js',
    '^expo-apple-authentication$': '<rootDir>/__mocks__/expo-apple-authentication.js',
    '^./utils/supabase$': '<rootDir>/__mocks__/supabase.js',
    '^../utils/supabase$': '<rootDir>/__mocks__/supabase.js',
    '^@react-native-google-signin/google-signin$': '<rootDir>/__mocks__/google-signin.js',
    '^react-native-purchases$': '<rootDir>/__mocks__/react-native-purchases.js',
    '^expo-constants$': '<rootDir>/__mocks__/expo-constants.js',
    '^react-native-markdown-display$': '<rootDir>/__mocks__/react-native-markdown-display.js',
  }
};
