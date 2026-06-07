/**
 * src/screens/HomeScreen.tsx
 * Main screen: user enters N, P, K, pH + city name.
 * Weather is auto-fetched. Result shows recommended crop + top 3.
 */

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { predictCropWithLocation, PredictResponse } from "../services/api";

// Crop emoji map for a friendlier UI
const CROP_EMOJI: Record<string, string> = {
  rice: "🌾", maize: "🌽", chickpea: "🫘", kidneybeans: "🫘",
  pigeonpeas: "🫘", mothbeans: "🫘", mungbean: "🫘", blackgram: "🫘",
  lentil: "🫘", pomegranate: "🍎", banana: "🍌", mango: "🥭",
  grapes: "🍇", watermelon: "🍉", muskmelon: "🍈", apple: "🍎",
  orange: "🍊", papaya: "🍈", coconut: "🥥", cotton: "🌿",
  jute: "🌿", coffee: "☕",
};

export default function HomeScreen() {
  const [form, setForm] = useState({
    N: "", P: "", K: "", ph: "", city_name: "",
  });
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState<PredictResponse | null>(null);
  const [error, setError]       = useState<string | null>(null);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handlePredict = async () => {
    // Basic empty check
    const { N, P, K, ph, city_name } = form;
    if (!N || !P || !K || !ph || !city_name) {
      setError("Please fill all fields including your city name.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await predictCropWithLocation({
        N        : parseFloat(N),
        P        : parseFloat(P),
        K        : parseFloat(K),
        ph       : parseFloat(ph),
        city_name: city_name.trim(),
      });
      setResult(response);
    } catch (e: any) {
      setError(e.message || "Prediction failed. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const emoji = result
    ? CROP_EMOJI[result.recommended_crop.toLowerCase()] ?? "🌱"
    : null;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>🌱</Text>
          <Text style={styles.headerTitle}>Agri-Smart</Text>
          <Text style={styles.headerSubtitle}>
            Enter your soil data and location to get the best crop recommendation
          </Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📍 Location</Text>
          <InputField
            label="City Name"
            placeholder="e.g. Lahore"
            value={form.city_name}
            onChangeText={(v) => handleChange("city_name", v)}
          />

          <Text style={[styles.cardTitle, { marginTop: 16 }]}>🧪 Soil Data</Text>

          <View style={styles.row}>
            <View style={styles.half}>
              <InputField
                label="Nitrogen (N)"
                placeholder="0–140 kg/ha"
                value={form.N}
                onChangeText={(v) => handleChange("N", v)}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <InputField
                label="Phosphorus (P)"
                placeholder="5–145 kg/ha"
                value={form.P}
                onChangeText={(v) => handleChange("P", v)}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.half}>
              <InputField
                label="Potassium (K)"
                placeholder="5–205 kg/ha"
                value={form.K}
                onChangeText={(v) => handleChange("K", v)}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <InputField
                label="Soil pH"
                placeholder="3.5–9.5"
                value={form.ph}
                onChangeText={(v) => handleChange("ph", v)}
                keyboardType="numeric"
              />
            </View>
          </View>

          <Text style={styles.hint}>
            🌤 Temperature, humidity & rainfall are fetched automatically from your city.
          </Text>
        </View>

        {/* Error */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        {/* Predict Button */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handlePredict}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Get Crop Recommendation</Text>
          )}
        </TouchableOpacity>

        {/* Result */}
        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultEmoji}>{emoji}</Text>
            <Text style={styles.resultCrop}>
              {result.recommended_crop.toUpperCase()}
            </Text>
            <Text style={styles.resultConf}>
              {result.confidence_pct}% confidence
            </Text>

            {result.low_confidence_warning && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  ⚠️ Low confidence — double-check your soil values
                </Text>
              </View>
            )}

            {/* Weather used */}
            {result.weather_used && (
              <View style={styles.weatherBox}>
                <Text style={styles.weatherTitle}>
                  🌤 Weather used ({result.weather_used.city})
                </Text>
                <Text style={styles.weatherItem}>
                  🌡 Temperature: {result.weather_used.temperature}°C
                </Text>
                <Text style={styles.weatherItem}>
                  💧 Humidity: {result.weather_used.humidity}%
                </Text>
                <Text style={styles.weatherItem}>
                  🌧 Rainfall (est.): {result.weather_used.rainfall} mm
                </Text>
                {result.weather_used.rain_is_estimated && (
                  <Text style={styles.weatherNote}>
                    * Rainfall estimated from current conditions
                  </Text>
                )}
              </View>
            )}

            {/* Top 3 */}
            <Text style={styles.top3Title}>Other options:</Text>
            {result.top3.slice(1).map((item, i) => (
              <View key={i} style={styles.top3Row}>
                <Text style={styles.top3Crop}>
                  {CROP_EMOJI[item.crop.toLowerCase()] ?? "🌱"} {item.crop}
                </Text>
                <Text style={styles.top3Conf}>{item.confidence_pct}%</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── Reusable input ─────────────────────────────────────────────────────────
function InputField({
  label, placeholder, value, onChangeText, keyboardType = "default",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: "default" | "numeric";
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const GREEN  = "#16a34a";
const LIGHT  = "#f0fdf4";

const styles = StyleSheet.create({
  container    : { flex: 1, backgroundColor: "#F9FAFB" },
  content      : { padding: 20, paddingBottom: 60 },
  header       : { alignItems: "center", marginBottom: 24 },
  headerEmoji  : { fontSize: 48, marginBottom: 8 },
  headerTitle  : { fontSize: 28, fontWeight: "700", color: GREEN },
  headerSubtitle: { fontSize: 13, color: "#6B7280", textAlign: "center", marginTop: 4 },
  card         : { backgroundColor: "#fff", borderRadius: 16, padding: 18,
                   shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8,
                   elevation: 3, marginBottom: 16 },
  cardTitle    : { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 12 },
  row          : { flexDirection: "row", gap: 12 },
  half         : { flex: 1 },
  inputGroup   : { marginBottom: 14 },
  label        : { fontSize: 12, fontWeight: "500", color: "#6B7280", marginBottom: 6 },
  input        : { borderWidth: 1, borderColor: "#D1FAE5", borderRadius: 10,
                   paddingHorizontal: 14, paddingVertical: 10, fontSize: 14,
                   backgroundColor: LIGHT, color: "#111827" },
  hint         : { fontSize: 11, color: "#6B7280", marginTop: 8, fontStyle: "italic" },
  errorBox     : { backgroundColor: "#FEF2F2", borderRadius: 10, padding: 12, marginBottom: 12 },
  errorText    : { color: "#B91C1C", fontSize: 13 },
  button       : { backgroundColor: GREEN, borderRadius: 14, paddingVertical: 16,
                   alignItems: "center", marginBottom: 24 },
  buttonDisabled: { opacity: 0.6 },
  buttonText   : { color: "#fff", fontSize: 16, fontWeight: "700" },
  resultCard   : { backgroundColor: "#fff", borderRadius: 16, padding: 20,
                   alignItems: "center", shadowColor: "#000", shadowOpacity: 0.08,
                   shadowRadius: 10, elevation: 4 },
  resultEmoji  : { fontSize: 64, marginBottom: 8 },
  resultCrop   : { fontSize: 28, fontWeight: "800", color: GREEN, letterSpacing: 1 },
  resultConf   : { fontSize: 14, color: "#6B7280", marginTop: 4 },
  warningBox   : { backgroundColor: "#FFFBEB", borderRadius: 10, padding: 10,
                   marginTop: 12, width: "100%" },
  warningText  : { color: "#92400E", fontSize: 12, textAlign: "center" },
  weatherBox   : { backgroundColor: LIGHT, borderRadius: 12, padding: 14,
                   marginTop: 16, width: "100%" },
  weatherTitle : { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 8 },
  weatherItem  : { fontSize: 13, color: "#4B5563", marginBottom: 4 },
  weatherNote  : { fontSize: 11, color: "#9CA3AF", marginTop: 4, fontStyle: "italic" },
  top3Title    : { fontSize: 13, fontWeight: "600", color: "#374151",
                   marginTop: 20, marginBottom: 8, alignSelf: "flex-start" },
  top3Row      : { flexDirection: "row", justifyContent: "space-between",
                   width: "100%", paddingVertical: 6,
                   borderBottomWidth: 1, borderColor: "#F3F4F6" },
  top3Crop     : { fontSize: 14, color: "#374151" },
  top3Conf     : { fontSize: 14, color: GREEN, fontWeight: "600" },
});
