// Mock fetch
global.fetch = jest.fn();

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock your theme
jest.mock('./theme/Colors', () => ({
  Colors: {
    light: {
      primary: '#007AFF',
      background: '#FFFFFF',
      text: '#000000',
      border: '#E5E5E5',
    },
    dark: {
      primary: '#007AFF',
      background: '#000000',
      text: '#FFFFFF',
      border: '#333333',
    },
  },
  Spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  useTheme: () => ({ isDark: false }),
  useThemeColors: () => ({
    primary: '#007AFF',
    background: '#FFFFFF',
    text: '#000000',
    border: '#E5E5E5',
  }),
  useThemeSpacing: () => ({
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  }),
}));

// Mock Expo
jest.mock('expo', () => ({
  ...jest.requireActual('expo'),
}));

jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: ({ children }) => children,
  // specific mocks for other gesture handler components if needed
}));

// Suppress console logs during tests
global.console = {
  ...console,
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
