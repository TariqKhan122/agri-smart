import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Radius, Shadow, Spacing } from '../theme';

interface Props {
  children: React.ReactNode;
  padding?: number;
  style?: ViewStyle;
}

export default function Card({ children, padding = Spacing.md, style }: Props) {
  return (
    <View style={[styles.card, { padding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    ...Shadow.card,
  },
});
