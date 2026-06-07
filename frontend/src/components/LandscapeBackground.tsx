import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet } from 'react-native';

interface Props {
  children: React.ReactNode;
}

export default function LandscapeBackground({ children }: Props) {
  return (
    <LinearGradient
      colors={['#F0FAF0', '#E4F4E8', '#C8E6C9', '#A5D6A7']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
