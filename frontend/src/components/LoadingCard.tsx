import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../theme';

interface Props {
  message?: string;
  color?: string;
}

export default function LoadingCard({ message = 'Loading...', color = AgriColors.primaryGreen }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <ActivityIndicator size="large" color={color} />
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.float,
    minWidth: 200,
  },
  message: {
    ...Typography.headingSm,
    color: AgriColors.textSecondary,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
});
