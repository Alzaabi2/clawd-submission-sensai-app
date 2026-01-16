import { useColorScheme } from 'react-native';

// Shared palette from testimonial-screen branch
const palette = {
  medium: '#24263B',
  darkBlue: '#151725', // Renamed from 'dark' to prevent conflict with theme object
  grey: '#9DA2AE',
  white: '#FFFFFF',
  red: '#E63A46',
  darkGrey: '#333333',
  darkRed: '#2D1A26',
  premium: '#FFD800',
  transparent: 'transparent',
};

// Color definitions for light and dark themes
export const Colors = {
  ...palette,
  light: {
    primary: '#E63946',
    background: '#151725',
    card: '#23263A',
    text: '#FFFFFF',
    secondaryText: '#9CA3AF',
    border: '#38383A',
    muted: '#2C2C2E',
    error: '#FF453A',
  },
  dark: {
    primary: '#E63946',
    background: '#151725',
    card: '#23263A',
    text: '#FFFFFF',
    secondaryText: '#9CA3AF',
    border: '#38383A',
    muted: '#2C2C2E',
    error: '#FF453A',
  },
};

// Spacing constants
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// Hook to get current theme colors
export const useThemeColors = () => {
  const colorScheme = useColorScheme();
  return Colors[colorScheme] || Colors.light; // Fallback to light mode
};

// Hook to get current theme spacing
export const useThemeSpacing = () => {
  return Spacing;
};

// Hook to get complete theme (colors + spacing)
export const useTheme = () => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();

  return {
    colors,
    spacing,
  };
};