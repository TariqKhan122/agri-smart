/**
 * profile.tsx — Real user profile with AsyncStorage + edit + logout
 */
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { getCurrentUser, updateProfile, logout, getCropHistory } from './database';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import { useFocusEffect } from 'expo-router';

export default function ProfileScreen() {
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [phone, setPhone]     = useState('');
  const [editing, setEditing] = useState(false);
  const [cropCount, setCropCount] = useState(0);

  useFocusEffect(useCallback(() => {
    loadUser();
  }, []));

  async function loadUser() {
    const user = await getCurrentUser();
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone || '');
    }
    const history = await getCropHistory();
    setCropCount(history.length);
  }

  async function handleSave() {
    await updateProfile({ name, phone });
    setEditing(false);
    Alert.alert('✅ Saved', 'Profile updated successfully.');
  }

  async function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/');
        },
      },
    ]);
  }

  const initials = name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="" backgroundColor={AgriColors.earthyBrown} />
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.card}>
            <LinearGradient
              colors={['rgba(57,181,74,0.15)', 'rgba(57,181,74,0.05)', 'rgba(57,181,74,0)']}
              style={styles.bannerGradient}
            />
            <View style={styles.avatarWrap}>
              <View style={styles.avatarCircle}>
                <Text style={styles.initialsText}>{initials}</Text>
              </View>
            </View>

            {editing ? (
              <View style={styles.editForm}>
                <Text style={styles.editLabel}>Full Name</Text>
                <TextInput style={styles.editInput} value={name} onChangeText={setName} placeholder="Your name" />
                <Text style={styles.editLabel}>Phone</Text>
                <TextInput style={styles.editInput} value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" />
                <Text style={[styles.editLabel, { color: '#aaa' }]}>Email (cannot change)</Text>
                <TextInput style={[styles.editInput, { color: '#aaa' }]} value={email} editable={false} />
              </View>
            ) : (
              <View style={styles.rowsContainer}>
                <ProfileRow label="NAME"  value={name  || '—'} />
                <ProfileRow label="EMAIL" value={email || '—'} shaded />
                <ProfileRow label="PHONE" value={phone || '—'} />
                <ProfileRow label="RECOMMENDATIONS" value={`${cropCount} saved`} shaded />
              </View>
            )}
          </View>

          {editing ? (
            <View style={styles.btnRow}>
              <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => { setEditing(false); loadUser(); }}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnSave]} onPress={handleSave}>
                <Text style={styles.btnSaveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.editBtn} onPress={() => setEditing(true)}>
              <Ionicons name="create-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color="#E53935" style={{ marginRight: 8 }} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

function ProfileRow({ label, value, shaded = false }: { label: string; value: string; shaded?: boolean }) {
  return (
    <View style={[styles.profileRow, shaded && styles.profileRowShaded]}>
      <View style={styles.accentDot} />
      <Text style={styles.profileLabel}>{label}</Text>
      <Text style={styles.profileValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea:          { flex: 1 },
  scroll:            { padding: Spacing.md, paddingBottom: Spacing.xl },
  card:              { backgroundColor: '#fff', borderRadius: Radius.lg, overflow: 'hidden', ...Shadow.float },
  bannerGradient:    { height: 80, width: '100%' },
  avatarWrap:        { alignItems: 'center', marginTop: -44, marginBottom: Spacing.md },
  avatarCircle:      { width: 88, height: 88, borderRadius: 44, backgroundColor: '#fff', borderWidth: 3, borderColor: AgriColors.primaryGreen, alignItems: 'center', justifyContent: 'center', ...Shadow.card },
  initialsText:      { fontSize: 30, fontWeight: '800', color: AgriColors.primaryGreen },
  rowsContainer:     { marginHorizontal: Spacing.md, marginBottom: Spacing.md, borderRadius: Radius.md, overflow: 'hidden' },
  profileRow:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14 },
  profileRowShaded:  { backgroundColor: AgriColors.lightGrey },
  accentDot:         { width: 6, height: 6, borderRadius: 3, backgroundColor: AgriColors.primaryGreen, marginRight: 10 },
  profileLabel:      { flex: 1, ...Typography.bodySm, fontWeight: '600', color: '#555', textTransform: 'uppercase', letterSpacing: 0.6 },
  profileValue:      { flex: 2, ...Typography.bodyLg, color: '#222' },
  editForm:          { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  editLabel:         { fontSize: 12, fontWeight: '600', color: '#555', textTransform: 'uppercase', marginBottom: 4, marginTop: 12 },
  editInput:         { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: '#222', backgroundColor: '#FAFAFA' },
  editBtn:           { marginTop: Spacing.lg, backgroundColor: AgriColors.earthyBrown, borderRadius: Radius.md, paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', ...Shadow.card },
  editBtnText:       { color: '#fff', ...Typography.bodyLg, fontWeight: '600' },
  btnRow:            { flexDirection: 'row', gap: 12, marginTop: Spacing.lg },
  btn:               { flex: 1, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center' },
  btnCancel:         { backgroundColor: '#F5F5F5' },
  btnCancelText:     { color: '#555', fontWeight: '600', fontSize: 15 },
  btnSave:           { backgroundColor: AgriColors.primaryGreen },
  btnSaveText:       { color: '#fff', fontWeight: '700', fontSize: 15 },
  logoutBtn:         { marginTop: Spacing.md, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', backgroundColor: '#FFF3F3', borderWidth: 1, borderColor: '#FFCDD2' },
  logoutText:        { color: '#E53935', fontWeight: '700', fontSize: 15 },
});
