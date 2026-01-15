import React, { useEffect } from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';

const Colors = {
  light: {
    error: '#FF3B30',
    background: '#FFFFFF',
  },
  dark: {
    error: '#FF453A',
    background: '#000000',
  },
};

const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
};

export default function ErrorToast({ message, onDismiss }) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme] || Colors.light;
  
  useEffect(() => {
    if (message && onDismiss) {
      const timer = setTimeout(onDismiss, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);

  if (!message) return null;
  
  return (
    <View style={styles.toastContainer(colors)} testID="error-toast">
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toastContainer: (colors) => ({
    position: 'absolute',
    top: 100,
    left: Spacing.md,
    right: Spacing.md,
    backgroundColor: colors.error,
    padding: Spacing.sm,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  }),
  toastText: {
    color: '#fff',
    flex: 1,
    fontSize: 14,
  },
});
