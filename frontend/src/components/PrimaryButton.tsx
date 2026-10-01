import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AgriColors, Radius, Typography } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'solid' | 'outline';
  icon?: React.ReactNode;
}

export default function PrimaryButton({ label, onPress, loading = false, variant = 'solid', icon }: Props) {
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
        <View style={styles.contentRow}>
          {icon && <View style={styles.iconSlot}>{icon}</View>}
          <Text style={[styles.label, isOutline ? styles.outlineLabel : styles.solidLabel]}>
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  solid: {
    backgroundColor: AgriColors.primaryGreen,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: AgriColors.primaryGreen,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSlot: {
    marginRight: 8,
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

