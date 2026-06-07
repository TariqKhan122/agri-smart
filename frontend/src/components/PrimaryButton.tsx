import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { AgriColors, Radius, Typography } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'solid' | 'outline';
}

export default function PrimaryButton({ label, onPress, loading = false, variant = 'solid' }: Props) {
  const isOutline = variant === 'outline';
  return (
    <TouchableOpacity
      style={[styles.btn, isOutline ? styles.outline : styles.solid]}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? AgriColors.primaryGreen : '#fff'} />
      ) : (
        <Text style={[styles.label, isOutline ? styles.outlineLabel : styles.solidLabel]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: Radius.md,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solid: {
    backgroundColor: AgriColors.primaryGreen,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: AgriColors.primaryGreen,
  },
  label: {
    ...Typography.bodyLg,
    fontWeight: '600',
  },
  solidLabel: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  outlineLabel: {
    color: AgriColors.primaryGreen,
  },
});
