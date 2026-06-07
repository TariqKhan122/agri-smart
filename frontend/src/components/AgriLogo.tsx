import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AgriColors, Radius, Shadow } from '../theme';

export default function AgriLogo() {
  return (
    <View style={styles.wrapper}>
      <View style={styles.logoBox}>
        <MaterialIcons name="eco" size={40} color={AgriColors.primaryGreen} />
      </View>
      <View style={styles.textRow}>
        <Text style={[styles.brandText, { color: AgriColors.primaryGreen }]}>Agri</Text>
        <Text style={[styles.brandText, { color: AgriColors.agriOrange }]}>Smart</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  logoBox: {
    width: 92,
    height: 92,
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: 'rgba(57,181,74,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.float,
  },
  textRow: {
    flexDirection: 'row',
    marginTop: 16,
  },
  brandText: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
});
