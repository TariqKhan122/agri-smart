import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AgriColors } from '../theme';

interface Props {
  title: string;
  backgroundColor?: string;
  showBack?: boolean;
}

export default function SectionHeader({
  title,
  backgroundColor = AgriColors.primaryGreen,
  showBack,
}: Props) {
  const bg = backgroundColor;
  const shouldShowBack = showBack !== undefined ? showBack : (title !== '' && title !== 'User Dashboard');

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.topRow}>
        {shouldShowBack ? (
          <TouchableOpacity onPress={() => router.back()} style={styles.sideSlot}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        ) : (
          <View style={styles.sideSlot} />
        )}
        <View style={styles.brandRow}>
          <Text style={[styles.brandText, { color: '#fff' }]}>Agri</Text>
          <Text style={[styles.brandText, { color: '#E8F5E9' }]}> Smart</Text>
        </View>
        <View style={styles.sideSlot} />
      </View>
      {title !== '' && (
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 44,
    paddingHorizontal: 16,
    paddingBottom: 10,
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
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  title: {
    color: '#E8F5E9',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
});
