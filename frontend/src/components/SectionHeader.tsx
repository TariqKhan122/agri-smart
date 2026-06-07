import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AgriColors } from '../theme';

interface Props {
  title: string;
  backgroundColor?: string;
}

export default function SectionHeader({ title, backgroundColor }: Props) {
  const bg = backgroundColor ?? AgriColors.dashboardOrange;
  const showBack = title !== '';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.topRow}>
        {showBack ? (
          <TouchableOpacity onPress={() => router.back()} style={styles.sideSlot}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        ) : (
          <View style={styles.sideSlot} />
        )}
        <View style={styles.brandRow}>
          <Text style={[styles.brandText, { color: AgriColors.primaryGreen }]}>Agri</Text>
          <Text style={[styles.brandText, { color: '#fff' }]}>Smart</Text>
        </View>
        <View style={styles.sideSlot} />
      </View>
      {showBack && (
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sideSlot: {
    width: 40,
  },
  brandRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
    paddingLeft: 4,
  },
});
