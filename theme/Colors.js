import { useColorScheme } from 'react-native';

// Color definitions for light and dark themes
export const Colors = {
  light: {
    primary: '#b32922',
    background: '#FFFFFF',
    card: '#F2F2F7',
    text: '#000000',
    secondaryText: '#8E8E93',
    border: '#C6C6C8',
    muted: '#E5E5EA',
    error: '#FF3B30',
  },
  dark: {
    primary: '#b32922',
    background: '#000000',
    card: '#1C1C1E',
    text: '#FFFFFF',
    secondaryText: '#8E8E93',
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
