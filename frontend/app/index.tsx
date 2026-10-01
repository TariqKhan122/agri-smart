/**
 * index.tsx — Login Screen with real AsyncStorage auth
 */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AgriLogo from '../src/components/AgriLogo';
import InputField from '../src/components/InputField';
import LandscapeBackground from '../src/components/LandscapeBackground';
import LoadingCard from '../src/components/LoadingCard';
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
        <LoadingCard message="Checking session..." />
      </LandscapeBackground>
    );
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView style={styles.keyboardAvoid} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.contentWrapper}>
              <View style={styles.logoSection}>
                <AgriLogo />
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
                    placeholder="Enter your email"
                  />
                  <InputField
                    label="Password"
                    icon={<Ionicons name="lock-closed-outline" size={20} color="#888" />}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholder="Enter your password"
                  />
                  <PrimaryButton
                    label={loading ? 'Logging in...' : 'Login'}
                    onPress={handleLogin}
                    loading={loading}
                  />
                  <View style={styles.createAccountWrap}>
                    <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/signup')}>
                      <Text style={styles.createAccountText}>Don't have an account? Sign up</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:           { flex: 1 },
  keyboardAvoid:      { flex: 1 },
  scrollContent:      { 
    flexGrow: 1, 
    justifyContent: 'center', 
    paddingHorizontal: 24, 
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  contentWrapper:     {
    width: '100%',
    alignSelf: 'center',
  },
  logoSection:        { alignItems: 'center', marginBottom: Spacing.md },
  formSection:        { paddingHorizontal: 0, paddingTop: 0 },
  welcomeText:        { ...Typography.headingMd, color: '#1B5E20', textAlign: 'center', marginBottom: Spacing.md, fontWeight: '700' },
  card:               { backgroundColor: '#fff', borderRadius: 24, padding: 24, ...Shadow.card, elevation: 6 },
  createAccountWrap:  { alignItems: 'center', marginTop: Spacing.xl },
  createAccountText:  { color: AgriColors.primaryGreen, ...Typography.bodySm, fontWeight: '600' },
});
