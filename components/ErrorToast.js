import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const theme = {
  colors: {
    error: '#FF3B30',
  },
  spacing: {
    sm: 8,
    md: 16,
    lg: 24,
  },
};

export default function ErrorToast({ message, onDismiss }) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(onDismiss, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);

  if (!message) return null;
  return (
    <View style={styles.toastContainer}>
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    bottom: theme.spacing.lg,
    left: theme.spacing.md,
    right: theme.spacing.md,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.error,
    borderRadius: 8,
  },
  toastText: {
    color: '#fff',
    textAlign: 'center',
  },
});
