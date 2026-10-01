import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Radius } from '../theme';

export default function AgriLogo() {
  return (
    <View style={styles.wrapper}>
      <Image
        source={require('../../assets/icon.png')}
        style={styles.logoIcon}
      />
      <View style={styles.textContainer}>
        <View style={styles.textRow}>
          <Text style={styles.brandAgri}>Agri</Text>
          <Text style={styles.brandSmart}> Smart</Text>
        </View>
        <Text style={styles.tagline}>Smart farming assistant</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
  },
  textContainer: {
    marginLeft: 12,
  },
  textRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandAgri: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1B5E20', // readable dark green
    letterSpacing: -0.5,
  },
  brandSmart: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2933', // dark gray
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 11,
    color: '#6E7680', // textSecondary
    fontWeight: '500',
    marginTop: 2,
    letterSpacing: 0.2,
  },
});
