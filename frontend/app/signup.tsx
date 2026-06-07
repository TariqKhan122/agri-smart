/**
 * signup.tsx — Sign Up Screen with AsyncStorage
 */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AgriLogo from '../src/components/AgriLogo';
import InputField from '../src/components/InputField';
import LandscapeBackground from '../src/components/LandscapeBackground';
import PrimaryButton from '../src/components/PrimaryButton';
import { signUp } from './database';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';

export default function SignUpScreen() {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [phone, setPhone]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSignUp() {
    if (!name || !email || !password || !confirm) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const result = await signUp({ name, email: email.trim(), phone, password });
    setLoading(false);
    if (result.success) {
      Alert.alert('✅ Account Created', 'Welcome to Agri-Smart!', [
        { text: 'Continue', onPress: () => router.replace('/dashboard') },
      ]);
    } else {
      Alert.alert('Sign Up Failed', result.error);
    }
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.logoSection}>
            <View style={styles.logoCard}>
              <AgriLogo />
            </View>
          </View>
          <Text style={styles.title}>Create Account</Text>
          <View style={styles.card}>
            <InputField
              label="Full Name"
              icon={<Ionicons name="person-outline" size={20} color="#888" />}
              value={name}
              onChangeText={setName}
            />
            <InputField
              label="Email"
              icon={<Ionicons name="mail-outline" size={20} color="#888" />}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <InputField
              label="Phone (optional)"
              icon={<Ionicons name="call-outline" size={20} color="#888" />}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <InputField
              label="Password"
              icon={<Ionicons name="lock-closed-outline" size={20} color="#888" />}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <InputField
              label="Confirm Password"
              icon={<Ionicons name="lock-closed-outline" size={20} color="#888" />}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
            />
            <PrimaryButton label={loading ? 'Creating Account...' : 'Sign Up'} onPress={handleSignUp} />
            <View style={styles.loginWrap}>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.loginText}>Already have an account? Login</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:   { flex: 1 },
  scroll:     { padding: Spacing.lg },
  logoSection:{ alignItems: 'center', marginBottom: Spacing.md },
  logoCard:   { backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: Radius.lg, paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl, ...Shadow.card },
  title:      { ...Typography.headingMd, color: '#fff', textAlign: 'center', marginBottom: Spacing.md, fontWeight: '700' },
  card:       { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.lg, ...Shadow.float },
  loginWrap:  { alignItems: 'center', marginTop: Spacing.md },
  loginText:  { color: AgriColors.primaryGreen, ...Typography.bodySm, fontWeight: '600' },
});
