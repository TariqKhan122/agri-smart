import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView, Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import InputField from '../src/components/InputField';
import PrimaryButton from '../src/components/PrimaryButton';
import {
  fetchFertilizerOptions,
  FertilizerInput,
  FertilizerPrediction,
  predictFertilizer,
} from '../src/services/api';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import { lastRecommendedCrop, savedSoilData, setLastFertilizerRecommendation } from './store';
import { validateNumericField, VALIDATION_LIMITS } from '../src/utils/validation';

type FormState = Record<keyof FertilizerInput, string>;

const DEFAULT_FORM: FormState = {
  Soil_pH: '6.5',
  Soil_Moisture: '45',
  Organic_Carbon: '0.8',
  Electrical_Conductivity: '1.1',
  Nitrogen_Level: '90',
  Phosphorus_Level: '42',
  Potassium_Level: '43',
  Temperature: '28',
  Humidity: '65',
  Rainfall: '120',
  Fertilizer_Used_Last_Season: '120',
  Yield_Last_Season: '4.5',
  Soil_Type: 'Loamy',
  Crop_Type: 'Wheat',
  Crop_Growth_Stage: 'Vegetative',
  Season: 'Rabi',
  Irrigation_Type: 'Canal',
  Previous_Crop: 'Rice',
  Region: 'Central',
};

const SOIL_NUMERIC: { key: keyof FertilizerInput; label: string; unit: string; placeholder: string }[] = [
  { key: 'Soil_pH', label: 'Soil pH', unit: 'pH', placeholder: '0.0 – 14.0' },
  { key: 'Soil_Moisture', label: 'Soil moisture', unit: '%', placeholder: '0 – 100' },
  { key: 'Organic_Carbon', label: 'Organic carbon', unit: '%', placeholder: '0.0 – 10.0' },
  { key: 'Electrical_Conductivity', label: 'Electrical conductivity', unit: 'dS/m', placeholder: '0.0 – 20.0' },
  { key: 'Nitrogen_Level', label: 'Nitrogen level', unit: 'kg/ha', placeholder: '0 – 1000' },
  { key: 'Phosphorus_Level', label: 'Phosphorus level', unit: 'kg/ha', placeholder: '0 – 1000' },
  { key: 'Potassium_Level', label: 'Potassium level', unit: 'kg/ha', placeholder: '0 – 1000' },
];
const SOIL_CATEGORY: { key: keyof FertilizerInput; label: string }[] = [
  { key: 'Soil_Type', label: 'Soil type' },
];

const WEATHER_NUMERIC: { key: keyof FertilizerInput; label: string; unit: string; placeholder: string }[] = [
  { key: 'Temperature', label: 'Temperature', unit: '°C', placeholder: '-10 – 60' },
  { key: 'Humidity', label: 'Humidity', unit: '%', placeholder: '0 – 100' },
  { key: 'Rainfall', label: 'Rainfall', unit: 'mm', placeholder: '0 – 1000' },
];
const WEATHER_CATEGORY: { key: keyof FertilizerInput; label: string }[] = [
  { key: 'Region', label: 'Region' },
  { key: 'Season', label: 'Season' },
];

const CROP_NUMERIC: { key: keyof FertilizerInput; label: string; unit: string; placeholder: string }[] = [
  { key: 'Fertilizer_Used_Last_Season', label: 'Fertilizer used last season', unit: 'kg/ha', placeholder: '0 – 1000' },
  { key: 'Yield_Last_Season', label: 'Yield last season', unit: 'tons/acre', placeholder: '0 – 100' },
];
const CROP_CATEGORY: { key: keyof FertilizerInput; label: string }[] = [
  { key: 'Crop_Type', label: 'Crop name' },
  { key: 'Crop_Growth_Stage', label: 'Growth stage' },
  { key: 'Irrigation_Type', label: 'Irrigation type' },
  { key: 'Previous_Crop', label: 'Previous crop' },
];

const FALLBACK_OPTIONS: Record<string, string[]> = {
  Soil_Type: ['Clay', 'Loamy', 'Sandy', 'Silt'],
  Crop_Type: ['Cotton', 'Maize', 'Potato', 'Rice', 'Sugarcane', 'Tomato', 'Wheat'],
  Crop_Growth_Stage: ['Flowering', 'Harvest', 'Sowing', 'Vegetative'],
  Season: ['Kharif', 'Rabi', 'Zaid'],
  Irrigation_Type: ['Canal', 'Drip', 'Rainfed', 'Sprinkler'],
  Previous_Crop: ['Cotton', 'Maize', 'Potato', 'Rice', 'Sugarcane', 'Tomato', 'Wheat'],
  Region: ['Central', 'East', 'North', 'South', 'West'],
};

function toTitleCase(value: string | null) {
  if (!value) return null;
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export default function FertilizerScreen() {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [options, setOptions] = useState<Record<string, string[]>>({});
  const [prediction, setPrediction] = useState<FertilizerPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useFocusEffect(useCallback(() => {
    const soil = savedSoilData;
    const crop = toTitleCase(lastRecommendedCrop);
    setForm(current => ({
      ...current,
      Soil_pH: soil ? String(soil.ph) : current.Soil_pH,
      Nitrogen_Level: soil ? String(soil.N) : current.Nitrogen_Level,
      Phosphorus_Level: soil ? String(soil.P) : current.Phosphorus_Level,
      Potassium_Level: soil ? String(soil.K) : current.Potassium_Level,
      Crop_Type: crop || current.Crop_Type,
    }));
    loadOptions();
  }, []));

  async function loadOptions() {
    try {
      const result = await fetchFertilizerOptions();
      setOptions(result);
      setForm(current => ({
        ...current,
        Crop_Type: result.Crop_Type?.includes(current.Crop_Type) ? current.Crop_Type : DEFAULT_FORM.Crop_Type,
        Previous_Crop: result.Previous_Crop?.includes(current.Previous_Crop)
          ? current.Previous_Crop
          : DEFAULT_FORM.Previous_Crop,
      }));
    } catch {
      setOptions({});
    }
  }

  function updateField(key: keyof FertilizerInput, value: string) {
    setForm(current => ({ ...current, [key]: value }));

    // Real-time inline validation for numeric fields
    const ALL_NUMERIC = [...SOIL_NUMERIC, ...WEATHER_NUMERIC, ...CROP_NUMERIC];
    const numericField = ALL_NUMERIC.find(f => f.key === key);
    if (numericField) {
      const spec = VALIDATION_LIMITS[key as keyof typeof VALIDATION_LIMITS];
      if (spec) {
        const errMsg = validateNumericField(value, spec.label, spec.min, spec.max);
        setErrors(prev => ({
          ...prev,
          [key]: errMsg || '',
        }));
      }
    }
  }

  function buildPayload(): FertilizerInput {
    const payload: any = {};
    const ALL_NUMERIC = [...SOIL_NUMERIC, ...WEATHER_NUMERIC, ...CROP_NUMERIC];
    const ALL_CATEGORY = [...SOIL_CATEGORY, ...WEATHER_CATEGORY, ...CROP_CATEGORY];
    
    let hasError = false;
    let newErrors: Record<string, string> = {};

    for (const field of ALL_NUMERIC) {
      const valueStr = form[field.key];
      const spec = VALIDATION_LIMITS[field.key as keyof typeof VALIDATION_LIMITS];
      if (spec) {
        const errMsg = validateNumericField(valueStr, spec.label, spec.min, spec.max);
        if (errMsg) {
          newErrors[field.key] = errMsg;
          hasError = true;
        } else {
          payload[field.key] = Number(valueStr.trim());
        }
      }
    }
    
    if (hasError) {
      setErrors(newErrors);
      throw new Error('Please fix the errors in the form.');
    }

    setErrors({});
    for (const field of ALL_CATEGORY) {
      payload[field.key] = form[field.key].trim();
    }
    return payload as FertilizerInput;
  }

  async function submit() {
    setLoading(true);
    setError('');
    setPrediction(null);
    try {
      const result = await predictFertilizer(buildPayload());
      setPrediction(result);
      setLastFertilizerRecommendation(result);
    } catch (e: any) {
      setError(e.message || 'Could not predict fertilizer.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Fertilizer Recommendation" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            
            {/* Soil Parameters Section */}
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <MaterialIcons name="landscape" size={22} color={AgriColors.primaryGreen} />
                <Text style={styles.title}>Soil Parameters</Text>
              </View>
              <View style={styles.divider} />
              
              {SOIL_NUMERIC.map(field => (
                <InputField
                  key={field.key}
                  label={field.label}
                  value={form[field.key]}
                  onChangeText={value => updateField(field.key, value)}
                  keyboardType="numeric"
                  unit={field.unit}
                  placeholder={field.placeholder}
                  error={errors[field.key]}
                />
              ))}
              
              {SOIL_CATEGORY.map(field => {
                const fieldOptions = options[field.key] || FALLBACK_OPTIONS[field.key] || [form[field.key]];
                return (
                  <View key={field.key} style={styles.inputGroup}>
                    <Text style={styles.chipSectionLabel}>{field.label}</Text>
                    <View style={styles.chipRow}>
                      {fieldOptions.map(value => (
                        <TouchableOpacity
                          key={value}
                          style={[styles.chip, form[field.key] === value && styles.chipActive]}
                          onPress={() => updateField(field.key, value)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.chipText, form[field.key] === value && styles.chipTextActive]}>{value}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Environmental Factors Section */}
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <MaterialIcons name="cloud" size={22} color={AgriColors.accentBlue} />
                <Text style={styles.title}>Environmental Factors</Text>
              </View>
              <View style={styles.divider} />
              
              {WEATHER_NUMERIC.map(field => (
                <InputField
                  key={field.key}
                  label={field.label}
                  value={form[field.key]}
                  onChangeText={value => updateField(field.key, value)}
                  keyboardType="numeric"
                  unit={field.unit}
                  placeholder={field.placeholder}
                  error={errors[field.key]}
                />
              ))}
              
              {WEATHER_CATEGORY.map(field => {
                const fieldOptions = options[field.key] || FALLBACK_OPTIONS[field.key] || [form[field.key]];
                return (
                  <View key={field.key} style={styles.inputGroup}>
                    <Text style={styles.chipSectionLabel}>{field.label}</Text>
                    <View style={styles.chipRow}>
                      {fieldOptions.map(value => (
                        <TouchableOpacity
                          key={value}
                          style={[styles.chip, form[field.key] === value && styles.chipActive]}
                          onPress={() => updateField(field.key, value)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.chipText, form[field.key] === value && styles.chipTextActive]}>{value}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Crop & History Section */}
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <MaterialIcons name="eco" size={22} color={AgriColors.agriOrange} />
                <Text style={styles.title}>Crop & History</Text>
              </View>
              <View style={styles.divider} />
              
              {CROP_CATEGORY.map(field => {
                const fieldOptions = options[field.key] || FALLBACK_OPTIONS[field.key] || [form[field.key]];
                return (
                  <View key={field.key} style={styles.inputGroup}>
                    <Text style={styles.chipSectionLabel}>{field.label}</Text>
                    <View style={styles.chipRow}>
                      {fieldOptions.map(value => (
                        <TouchableOpacity
                          key={value}
                          style={[styles.chip, form[field.key] === value && styles.chipActive]}
                          onPress={() => updateField(field.key, value)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.chipText, form[field.key] === value && styles.chipTextActive]}>{value}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              })}
              
              {CROP_NUMERIC.map(field => (
                <InputField
                  key={field.key}
                  label={field.label}
                  value={form[field.key]}
                  onChangeText={value => updateField(field.key, value)}
                  keyboardType="numeric"
                  unit={field.unit}
                  placeholder={field.placeholder}
                  error={errors[field.key]}
                />
              ))}
            </View>

            <View style={styles.buttonWrapper}>
              <PrimaryButton
                label="Predict Fertilizer"
                onPress={submit}
                loading={loading}
                icon={<MaterialIcons name="science" size={20} color="#fff" />}
              />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            {prediction ? (
              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Recommended Fertilizer</Text>
                <Text style={styles.result}>{prediction.recommended_fertilizer}</Text>
                <Text style={styles.confidence}>{prediction.confidence_pct}% confidence</Text>

                <Text style={styles.optionTitle}>Top Alternate Choices</Text>
                {prediction.top3.map(item => (
                  <View key={item.fertilizer} style={styles.optionRow}>
                    <Text style={styles.optionName}>{item.fertilizer}</Text>
                    <Text style={styles.optionScore}>{item.confidence_pct}%</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { padding: Spacing.md, paddingBottom: 60 },
  card: {
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadow.float,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { ...Typography.headingMd, color: AgriColors.textPrimary, flex: 1, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#EDF2F7', marginVertical: 12 },
  inputGroup: { marginBottom: 14 },
  chipSectionLabel: { ...Typography.label, color: '#555', marginBottom: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#F8FAFC',
    marginBottom: 4,
  },
  chipActive: {
    backgroundColor: AgriColors.primaryGreen,
    borderColor: AgriColors.primaryGreen,
    ...Shadow.card,
  },
  chipText: {
    color: AgriColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  buttonWrapper: { marginTop: Spacing.sm, marginBottom: Spacing.md },
  error: { color: '#E53935', textAlign: 'center', marginBottom: Spacing.md, fontWeight: '600' },
  
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: AgriColors.primaryGreen,
    ...Shadow.float,
  },
  resultLabel: { ...Typography.label, color: AgriColors.textSecondary, textAlign: 'center', fontWeight: '700' },
  result: {
    ...Typography.displayLarge,
    color: AgriColors.primaryGreen,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '800',
  },
  confidence: { textAlign: 'center', color: AgriColors.textSecondary, marginTop: 4, fontSize: 13, fontWeight: '500' },
  optionTitle: { ...Typography.headingSm, color: AgriColors.textPrimary, marginTop: 18, marginBottom: 8, fontWeight: '700' },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#EEF2EE',
    paddingVertical: 12,
  },
  optionName: { color: AgriColors.textPrimary, fontWeight: '600' },
  optionScore: { color: AgriColors.primaryGreen, fontWeight: '700' },
});
