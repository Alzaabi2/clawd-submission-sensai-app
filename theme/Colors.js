export const Colors = {
  medium: '#24263B',
  dark: '#151725',
  grey: '#9DA2AE',
  white: '#FFFFFF',
  red: '#E63A46',
  darkGrey: '#333333',
  darkRed: '#2D1A26',
  premium: '#FFD800',
  transparent: 'transparent',
};

// Theme mapping
export const Theme = {
  background: Colors.dark,
  text: Colors.white,
  secondaryText: Colors.grey,
  muted: Colors.medium,
  primary: Colors.red,
  secondary: Colors.medium,
  card: Colors.medium,
  border: Colors.darkGrey,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// Simple hooks for now, can be expanded for context/dark mode later
export const useThemeColors = () => Theme;
export const useThemeSpacing = () => Spacing;