import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, ScrollView, Modal,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import InputField from '../src/components/InputField';
import PrimaryButton from '../src/components/PrimaryButton';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';

import { setSavedSoilData } from './store';
import { saveSoilRecord } from './database';
import { validateNumericField, VALIDATION_LIMITS } from '../src/utils/validation';

export default function SoilWaterScreen() {
  const [ph, setPh]                   = useState('');
  const [nitrogen, setNitrogen]       = useState('');
  const [phosphorus, setPhosphorus]   = useState('');
  const [potassium, setPotassium]     = useState('');
  const [errors, setErrors]           = useState<{ph?: string, n?: string, p?: string, k?: string}>({});
  const [showSuccess, setShowSuccess] = useState(false);

  const handlePhChange = (text: string) => {
    setPh(text);
    const err = validateNumericField(text, 'Soil pH', VALIDATION_LIMITS.Soil_pH.min, VALIDATION_LIMITS.Soil_pH.max);
    setErrors(prev => ({ ...prev, ph: err }));
  };

  const handleNitrogenChange = (text: string) => {
    setNitrogen(text);
    const err = validateNumericField(text, 'Nitrogen', VALIDATION_LIMITS.Nitrogen_Level.min, VALIDATION_LIMITS.Nitrogen_Level.max);
    setErrors(prev => ({ ...prev, n: err }));
  };

  const handlePhosphorusChange = (text: string) => {
    setPhosphorus(text);
    const err = validateNumericField(text, 'Phosphorus', VALIDATION_LIMITS.Phosphorus_Level.min, VALIDATION_LIMITS.Phosphorus_Level.max);
    setErrors(prev => ({ ...prev, p: err }));
  };

  const handlePotassiumChange = (text: string) => {
    setPotassium(text);
    const err = validateNumericField(text, 'Potassium', VALIDATION_LIMITS.Potassium_Level.min, VALIDATION_LIMITS.Potassium_Level.max);
    setErrors(prev => ({ ...prev, k: err }));
  };

  function handleSave() {
    const phErr = validateNumericField(ph, 'Soil pH', VALIDATION_LIMITS.Soil_pH.min, VALIDATION_LIMITS.Soil_pH.max);
    const nErr = validateNumericField(nitrogen, 'Nitrogen', VALIDATION_LIMITS.Nitrogen_Level.min, VALIDATION_LIMITS.Nitrogen_Level.max);
    const pErr = validateNumericField(phosphorus, 'Phosphorus', VALIDATION_LIMITS.Phosphorus_Level.min, VALIDATION_LIMITS.Phosphorus_Level.max);
    const kErr = validateNumericField(potassium, 'Potassium', VALIDATION_LIMITS.Potassium_Level.min, VALIDATION_LIMITS.Potassium_Level.max);

    const newErrors = { ph: phErr, n: nErr, p: pErr, k: kErr };
    setErrors(newErrors);

    if (phErr || nErr || pErr || kErr) {
      return;
    }

    const N = parseFloat(nitrogen);
    const P = parseFloat(phosphorus);
    const K = parseFloat(potassium);
    const phV = parseFloat(ph);

    setSavedSoilData({ N, P, K, ph: phV });
    saveSoilRecord({ N, P, K, ph: phV });

    setShowSuccess(true);
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Soil Data" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={18} color={AgriColors.primaryGreen} />
              <Text style={styles.infoText}>
                Enter your soil test values. Weather will be auto-detected from your GPS location.
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Soil Parameters</Text>
              
              <InputField
                label="Soil pH"
                unit="pH"
                placeholder="0 – 14"
                value={ph}
                onChangeText={handlePhChange}
                icon={<Ionicons name="flask-outline" size={20} color={AgriColors.primaryGreen} />}
                error={errors.ph}
                keyboardType="numeric"
              />
              
              <InputField
                label="Nitrogen (N)"
                unit="kg/ha"
                placeholder="0 – 1000"
                value={nitrogen}
                onChangeText={handleNitrogenChange}
                icon={<Ionicons name="leaf-outline" size={20} color={AgriColors.primaryGreen} />}
                error={errors.n}
                keyboardType="numeric"
              />
              
              <InputField
                label="Phosphorus (P)"
                unit="kg/ha"
                placeholder="0 – 1000"
                value={phosphorus}
                onChangeText={handlePhosphorusChange}
                icon={<Ionicons name="leaf-outline" size={20} color={AgriColors.primaryGreen} />}
                error={errors.p}
                keyboardType="numeric"
              />
              
              <InputField
                label="Potassium (K)"
                unit="kg/ha"
                placeholder="0 – 1000"
                value={potassium}
                onChangeText={handlePotassiumChange}
                icon={<Ionicons name="leaf-outline" size={20} color={AgriColors.primaryGreen} />}
                error={errors.k}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.buttonWrapper}>
              <PrimaryButton
                label="Save & Get Recommendation"
                onPress={handleSave}
                icon={<Ionicons name="checkmark-circle-outline" size={20} color="#fff" />}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark-circle" size={48} color={AgriColors.primaryGreen} />
            </View>
            <Text style={styles.modalTitle}>Soil Data Saved</Text>
            <Text style={styles.modalText}>Your soil data has been updated successfully.</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnOutline} onPress={() => setShowSuccess(false)}>
                <Text style={styles.modalBtnOutlineText}>Stay Here</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnPrimary} onPress={() => { setShowSuccess(false); router.push('/crop'); }}>
                <Text style={styles.modalBtnPrimaryText}>View Recommendation</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:      { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: 60 },
  infoBox:       { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: 'rgba(57,181,74,0.08)', borderRadius: Radius.md, padding: 12, marginBottom: Spacing.md },
  infoText:      { flex: 1, fontSize: 12, color: AgriColors.textSecondary, lineHeight: 18 },
  card:          { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.lg, ...Shadow.float },
  sectionTitle:  { ...Typography.headingMd, color: AgriColors.primaryGreen, marginBottom: Spacing.md, borderLeftWidth: 3, borderLeftColor: AgriColors.primaryGreen, paddingLeft: 8 },
  buttonWrapper: { marginTop: Spacing.lg },
  modalOverlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  modalContent:  { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.xl, alignItems: 'center', width: '100%', maxWidth: 340, ...Shadow.float },
  successIconCircle: { width: 80, height: 80, borderRadius: Radius.full, backgroundColor: 'rgba(57,181,74,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  modalTitle:    { ...Typography.headingMd, color: AgriColors.textPrimary, marginTop: Spacing.sm, marginBottom: Spacing.xs, fontWeight: '700' },
  modalText:     { ...Typography.bodySm, color: AgriColors.textSecondary, textAlign: 'center', marginBottom: Spacing.xl, lineHeight: 18 },
  modalButtons:  { flexDirection: 'row', gap: Spacing.md, width: '100%' },
  modalBtnOutline: { flex: 1, borderWidth: 1.5, borderColor: AgriColors.primaryGreen, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center' },
  modalBtnOutlineText: { color: AgriColors.primaryGreen, fontWeight: '700', fontSize: 14 },
  modalBtnPrimary: { flex: 1, backgroundColor: AgriColors.primaryGreen, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', ...Shadow.card },
  modalBtnPrimaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
