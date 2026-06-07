/**
 * index.tsx — Login Screen with real AsyncStorage auth
 */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AgriLogo from '../src/components/AgriLogo';
import InputField from '../src/components/InputField';
import LandscapeBackground from '../src/components/LandscapeBackground';
import PrimaryButton from '../src/components/PrimaryButton';
import { login, isLoggedIn } from './database';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';

export default function LoginScreen() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [checking, setChecking] = useState(true);

  // Auto-login if already logged in
  useEffect(() => {
    isLoggedIn().then(loggedIn => {
      if (loggedIn) router.replace('/dashboard');
      else setChecking(false);
    });
  }, []);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.success) {
      router.replace('/dashboard');
    } else {
      Alert.alert('Login Failed', result.error ?? 'Invalid credentials.');
    }
  }

  if (checking) {
    return (
      <LandscapeBackground>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      </LandscapeBackground>
    );
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.logoSection}>
          <View style={styles.logoCard}>
            <AgriLogo />
          </View>
        </View>
        <View style={styles.formSection}>
          <Text style={styles.welcomeText}>Welcome back</Text>
          <View style={styles.card}>
            <InputField
              label="Email"
              icon={<Ionicons name="mail-outline" size={20} color="#888" />}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <InputField
              label="Password"
              icon={<Ionicons name="lock-closed-outline" size={20} color="#888" />}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <PrimaryButton
              label={loading ? 'Logging in...' : 'Login'}
              onPress={handleLogin}
            />
            <View style={styles.createAccountWrap}>
              <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/signup')}>
                <Text style={styles.createAccountText}>Don't have an account? Sign up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View style={styles.bottomSpacer} />
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:           { flex: 1 },
  logoSection:        { flex: 2, justifyContent: 'center', alignItems: 'center' },
  logoCard:           { backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: Radius.lg, paddingVertical: Spacing.xl, paddingHorizontal: Spacing.xl, ...Shadow.card },
  formSection:        { flex: 3, paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
  welcomeText:        { ...Typography.headingMd, color: '#fff', textAlign: 'center', marginBottom: Spacing.md, fontWeight: '700' },
  card:               { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.lg, ...Shadow.float },
  createAccountWrap:  { alignItems: 'center', marginTop: Spacing.md },
  createAccountText:  { color: AgriColors.primaryGreen, ...Typography.bodySm, fontWeight: '600' },
  bottomSpacer:       { height: 40 },
});
