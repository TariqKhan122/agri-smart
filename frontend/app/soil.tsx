/**
 * soil.tsx — Only 4 inputs: Soil pH, N, P, K
 * Removed: Soil Moisture, Water pH
 */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';

import { setSavedSoilData } from './store';
import { saveSoilRecord } from './database';

interface FieldProps {
  label: string; value: string; unit: string; placeholder: string;
  onChangeText: (text: string) => void;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

function InputField({ label, value, unit, placeholder, onChangeText, icon }: FieldProps) {
  return (
    <View style={styles.fieldWrapper}>
      <View style={styles.fieldLabel}>
        <Ionicons name={icon} size={18} color={AgriColors.primaryGreen} style={{ marginRight: 6 }} />
        <Text style={styles.labelText}>{label}</Text>
        <Text style={styles.unitText}>{unit}</Text>
      </View>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType="numeric"
        placeholder={placeholder}
        placeholderTextColor="#BDBDBD"
      />
    </View>
  );
}

export default function SoilWaterScreen() {
  const [ph, setPh]                   = useState('');
  const [nitrogen, setNitrogen]       = useState('');
  const [phosphorus, setPhosphorus]   = useState('');
  const [potassium, setPotassium]     = useState('');

  function handleSave() {
    if (!ph || !nitrogen || !phosphorus || !potassium) {
      Alert.alert('Missing Fields', 'Please fill in all 4 fields:\nSoil pH, Nitrogen, Phosphorus and Potassium.');
      return;
    }
    const N = parseFloat(nitrogen);
    const P = parseFloat(phosphorus);
    const K = parseFloat(potassium);
    const phV = parseFloat(ph);

    if (isNaN(N) || isNaN(P) || isNaN(K) || isNaN(phV)) {
      Alert.alert('Invalid Values', 'Please enter valid numbers in all fields.');
      return;
    }
    const errors: string[] = [];
    if (phV < 3.5 || phV > 9.5) errors.push('Soil pH must be 3.5 – 9.5');
    if (N < 0    || N > 140)    errors.push('Nitrogen must be 0 – 140 kg/ha');
    if (P < 5    || P > 145)    errors.push('Phosphorus must be 5 – 145 kg/ha');
    if (K < 5    || K > 205)    errors.push('Potassium must be 5 – 205 kg/ha');
    if (errors.length > 0) { Alert.alert('Out of Range', errors.join('\n')); return; }

    setSavedSoilData({ N, P, K, ph: phV });
    saveSoilRecord({ N, P, K, ph: phV });

    Alert.alert(
      '✅ Soil Data Saved',
      'Your soil data has been saved. Go to Crop Recommendation to see your result.',
      [
        { text: 'View Recommendation', onPress: () => router.push('/crop') },
        { text: 'Stay Here', style: 'cancel' },
      ]
    );
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Soil Data" backgroundColor={AgriColors.primaryGreen} />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scrollContent}>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={18} color={AgriColors.primaryGreen} />
              <Text style={styles.infoText}>
                Enter your soil test values. Weather will be auto-detected from your GPS location.
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Soil Parameters</Text>
              <InputField label="Soil pH"      unit="pH"    placeholder="3.5 – 9.5"  value={ph}         onChangeText={setPh}         icon="flask-outline" />
              <View style={styles.divider} />
              <InputField label="Nitrogen (N)" unit="kg/ha" placeholder="0 – 140"    value={nitrogen}   onChangeText={setNitrogen}   icon="leaf-outline" />
              <View style={styles.divider} />
              <InputField label="Phosphorus (P)" unit="kg/ha" placeholder="5 – 145" value={phosphorus}  onChangeText={setPhosphorus} icon="leaf-outline" />
              <View style={styles.divider} />
              <InputField label="Potassium (K)" unit="kg/ha" placeholder="5 – 205"  value={potassium}   onChangeText={setPotassium}  icon="leaf-outline" />
            </View>

            <TouchableOpacity style={styles.saveBtn} activeOpacity={0.8} onPress={handleSave}>
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.saveBtnText}>Save & Get Recommendation</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:      { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xl },
  infoBox:       { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: 'rgba(57,181,74,0.08)', borderRadius: Radius.md, padding: 12, marginBottom: Spacing.md },
  infoText:      { flex: 1, fontSize: 12, color: AgriColors.textSecondary, lineHeight: 18 },
  card:          { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.lg, ...Shadow.float },
  sectionTitle:  { ...Typography.headingMd, color: AgriColors.primaryGreen, marginBottom: Spacing.sm, borderLeftWidth: 3, borderLeftColor: AgriColors.primaryGreen, paddingLeft: 8 },
  fieldWrapper:  { paddingVertical: Spacing.sm },
  fieldLabel:    { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  labelText:     { flex: 1, ...Typography.bodyLg, fontWeight: '600', color: AgriColors.textPrimary },
  unitText:      { ...Typography.bodySm, color: '#888' },
  input:         { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: 10, ...Typography.bodyLg, color: '#222', backgroundColor: '#FAFAFA' },
  divider:       { height: 1, backgroundColor: '#F0F0F0', marginVertical: 2 },
  saveBtn:       { marginTop: Spacing.lg, backgroundColor: AgriColors.primaryGreen, borderRadius: Radius.lg, paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', ...Shadow.card },
  saveBtnText:   { color: '#fff', ...Typography.bodyLg, fontWeight: '700', letterSpacing: 0.5 },
});
