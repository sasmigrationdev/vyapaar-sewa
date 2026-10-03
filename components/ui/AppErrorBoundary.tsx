import { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ErrorBoundaryProps } from 'expo-router';
import { Text } from '@/components/ui/Text';
import { Colors } from '@/constants/theme';
import { saveLastJsError } from '@/lib/utils/crashGuard.utils';

/**
 * Fallback screen for render errors (exported as expo-router's ErrorBoundary
 * from app/_layout.tsx). Without it, a render error crashes the whole app.
 */
export function AppErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    saveLastJsError(error, true, 'boundary');
  }, [error]);

  return (
    <View style={styles.container}>
      <Ionicons name="alert-circle-outline" size={56} color={Colors.primary} />
      <Text style={styles.title}>Kuch galat ho gaya</Text>
      <Text style={styles.subtitle}>Something went wrong. Please try again.</Text>
      {__DEV__ && <Text style={styles.devMessage}>{error.message}</Text>}
      <TouchableOpacity style={styles.button} onPress={retry} accessibilityRole="button">
        <Text style={styles.buttonText}>Try again</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  devMessage: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    marginTop: 8,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
});
