import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useThemeColors } from '../theme/Colors';

// Define spacing constants locally to avoid theme dependency issues
const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export default function SampleQuestionsButton({ 
  onPress, 
  disabled = false, 
  loading = false,
  hasText = false 
}) {
  const colors = useThemeColors();

  const getButtonText = () => {
    if (loading) return 'Asking...';
    if (hasText) return 'Ask AI';
    return 'Ask AI';
  };

  const getButtonIcon = () => {
    if (loading) return 'spinner';
    if (hasText) return 'send';
    return 'lightbulb-o';
  };

  return (
    <TouchableOpacity
      style={[
        styles.button(colors, SPACING),
        disabled && styles.buttonDisabled(colors)
      ]}
      onPress={onPress}
      disabled={disabled}
      testID="ask-button"
    >
      <FontAwesome 
        name={getButtonIcon()} 
        size={16} 
        color={colors.background} 
        style={styles.buttonIcon}
      />
      <Text style={styles.buttonText(colors)}>{getButtonText()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: (colors, spacing) => ({
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 10,
    width: '100%',
  }),
  
  buttonDisabled: (colors) => ({
    backgroundColor: colors.muted,
  }),
  
  buttonIcon: {
    marginRight: SPACING.sm,
  },
  
  buttonText: (colors) => ({
    color: colors.background,
    fontWeight: 'bold',
    fontSize: 16,
  }),
});
