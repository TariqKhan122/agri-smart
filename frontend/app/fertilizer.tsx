import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import {
  fetchFertilizerOptions,
  FertilizerInput,
  FertilizerPrediction,
  predictFertilizer,
} from '../src/services/api';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import { lastRecommendedCrop, savedSoilData, setLastFertilizerRecommendation } from './store';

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

const NUMERIC_FIELDS: { key: keyof FertilizerInput; label: string }[] = [
  { key: 'Soil_pH', label: 'Soil pH' },
  { key: 'Soil_Moisture', label: 'Soil moisture (%)' },
  { key: 'Organic_Carbon', label: 'Organic carbon' },
  { key: 'Electrical_Conductivity', label: 'Electrical conductivity' },
  { key: 'Nitrogen_Level', label: 'Nitrogen level' },
  { key: 'Phosphorus_Level', label: 'Phosphorus level' },
  { key: 'Potassium_Level', label: 'Potassium level' },
  { key: 'Temperature', label: 'Temperature' },
  { key: 'Humidity', label: 'Humidity' },
  { key: 'Rainfall', label: 'Rainfall' },
  { key: 'Fertilizer_Used_Last_Season', label: 'Fertilizer used last season' },
  { key: 'Yield_Last_Season', label: 'Yield last season' },
];

const CATEGORY_FIELDS: { key: keyof FertilizerInput; label: string }[] = [
  { key: 'Soil_Type', label: 'Soil type' },
  { key: 'Crop_Type', label: 'Crop name' },
  { key: 'Crop_Growth_Stage', label: 'Growth stage' },
  { key: 'Season', label: 'Season' },
  { key: 'Irrigation_Type', label: 'Irrigation type' },
  { key: 'Previous_Crop', label: 'Previous crop' },
  { key: 'Region', label: 'Region' },
];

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
  }

  function buildPayload(): FertilizerInput {
    const payload: any = {};
    for (const field of NUMERIC_FIELDS) {
      const value = Number(form[field.key]);
      if (!Number.isFinite(value)) {
        throw new Error(`${field.label} must be a number.`);
      }
      payload[field.key] = value;
    }
    for (const field of CATEGORY_FIELDS) {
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
        <SectionHeader title="Fertilizer Recommendation" backgroundColor={AgriColors.primaryGreen} />
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <MaterialIcons name="science" size={24} color={AgriColors.primaryGreen} />
              <Text style={styles.title}>Field Inputs</Text>
            </View>

            {NUMERIC_FIELDS.map(field => (
              <View key={field.key} style={styles.inputGroup}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  value={form[field.key]}
                  onChangeText={value => updateField(field.key, value)}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>
            ))}

            {CATEGORY_FIELDS.map(field => (
              <View key={field.key} style={styles.inputGroup}>
                <Text style={styles.label}>{field.label}</Text>
                <View style={styles.chipRow}>
                  {(options[field.key] || [form[field.key]]).map(value => (
                    <TouchableOpacity
                      key={value}
                      style={[styles.chip, form[field.key] === value && styles.chipActive]}
                      onPress={() => updateField(field.key, value)}
                    >
                      <Text style={[styles.chipText, form[field.key] === value && styles.chipTextActive]}>
                        {value}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}

            <TouchableOpacity style={styles.button} onPress={submit} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Predict Fertilizer</Text>}
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {prediction ? (
            <View style={styles.card}>
              <Text style={styles.resultLabel}>Recommended Fertilizer</Text>
              <Text style={styles.result}>{prediction.recommended_fertilizer}</Text>
              <Text style={styles.confidence}>{prediction.confidence_pct}% confidence</Text>

              <Text style={styles.sectionTitle}>Top Choices</Text>
              {prediction.top3.map(item => (
                <View key={item.fertilizer} style={styles.optionRow}>
                  <Text style={styles.optionName}>{item.fertilizer}</Text>
                  <Text style={styles.optionScore}>{item.confidence_pct}%</Text>
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { padding: Spacing.md, paddingBottom: Spacing.xl },
  card: {
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadow.float,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  title: { ...Typography.headingMd, color: AgriColors.textPrimary, flex: 1 },
  inputGroup: { marginBottom: 12 },
  label: { ...Typography.label, color: AgriColors.textSecondary, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#D8E2D7',
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: AgriColors.textPrimary,
    backgroundColor: '#FAFCFA',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#D8E2D7',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FAFCFA',
  },
  chipActive: { backgroundColor: AgriColors.primaryGreen, borderColor: AgriColors.primaryGreen },
  chipText: { color: AgriColors.textPrimary, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  button: {
    marginTop: 8,
    backgroundColor: AgriColors.primaryGreen,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  error: { color: '#E53935', textAlign: 'center', marginBottom: Spacing.md },
  resultLabel: { ...Typography.label, color: AgriColors.textSecondary, textAlign: 'center' },
  result: {
    ...Typography.displayLarge,
    color: AgriColors.primaryGreen,
    textAlign: 'center',
    marginTop: 4,
  },
  confidence: { textAlign: 'center', color: AgriColors.textSecondary, marginTop: 4 },
  sectionTitle: { ...Typography.headingSm, color: AgriColors.textPrimary, marginTop: 18, marginBottom: 8 },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#EEF2EE',
    paddingVertical: 10,
  },
  optionName: { color: AgriColors.textPrimary, fontWeight: '700' },
  optionScore: { color: AgriColors.primaryGreen, fontWeight: '800' },
});
