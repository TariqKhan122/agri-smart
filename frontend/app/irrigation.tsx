/**
 * irrigation.tsx — Smart Irrigation Plan
 * Automatically recommends irrigation method, water amount and schedule
 * based on the predicted crop from crop.tsx
 */
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { lastRecommendedCrop } from './store';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';

// ── Irrigation knowledge base ─────────────────────────────────────────────────
// Based on agronomic research for common crops
interface IrrigationPlan {
  method: string;
  waterPerWeek: string;
  frequency: string;
  bestTime: string;
  tips: string[];
  icon: string;
}

const IRRIGATION_DB: Record<string, IrrigationPlan> = {
  rice:        { method: 'Flood Irrigation',  waterPerWeek: '50–60 mm', frequency: 'Keep field flooded',     bestTime: 'Morning',          icon: '🌾', tips: ['Maintain 5cm water depth', 'Drain field 2 weeks before harvest', 'Use bunds to retain water'] },
  maize:       { method: 'Furrow Irrigation', waterPerWeek: '25–35 mm', frequency: 'Every 7–10 days',        bestTime: 'Morning',          icon: '🌽', tips: ['Critical at silking stage', 'Avoid waterlogging', 'Mulch to retain moisture'] },
  wheat:       { method: 'Sprinkler',         waterPerWeek: '20–30 mm', frequency: 'Every 10–14 days',       bestTime: 'Early morning',    icon: '🌿', tips: ['Critical at crown root stage', 'Avoid evening irrigation', 'Reduce at grain filling'] },
  cotton:      { method: 'Drip Irrigation',   waterPerWeek: '30–40 mm', frequency: 'Every 5–7 days',         bestTime: 'Morning',          icon: '🌱', tips: ['Use drip for water efficiency', 'Critical at flowering', 'Reduce at boll opening'] },
  sugarcane:   { method: 'Furrow Irrigation', waterPerWeek: '40–50 mm', frequency: 'Every 7–10 days',        bestTime: 'Morning/Evening',  icon: '🎋', tips: ['High water demand crop', 'Use trash mulching', 'Critical at grand growth phase'] },
  mango:       { method: 'Drip Irrigation',   waterPerWeek: '20–25 mm', frequency: 'Every 7 days',           bestTime: 'Morning',          icon: '🥭', tips: ['Stop irrigation at pre-harvest', 'Critical at fruit set', 'Use basin method alternatively'] },
  banana:      { method: 'Drip Irrigation',   waterPerWeek: '35–45 mm', frequency: 'Every 3–4 days',         bestTime: 'Morning',          icon: '🍌', tips: ['High water requirement', 'Avoid water stress at flowering', 'Mulch around plants'] },
  grapes:      { method: 'Drip Irrigation',   waterPerWeek: '20–30 mm', frequency: 'Every 5–7 days',         bestTime: 'Morning',          icon: '🍇', tips: ['Reduce at ripening stage', 'Use deficit irrigation for quality', 'Avoid wet foliage'] },
  apple:       { method: 'Drip Irrigation',   waterPerWeek: '25–30 mm', frequency: 'Every 7 days',           bestTime: 'Morning',          icon: '🍎', tips: ['Critical at fruit development', 'Mulch to conserve moisture', 'Reduce before harvest'] },
  coconut:     { method: 'Basin Irrigation',  waterPerWeek: '40–45 mm', frequency: 'Every 7–10 days',        bestTime: 'Morning',          icon: '🥥', tips: ['High humidity preferred', 'Use green manure around basin', 'Reduce in rainy season'] },
  coffee:      { method: 'Drip Irrigation',   waterPerWeek: '25–30 mm', frequency: 'Every 7 days',           bestTime: 'Morning',          icon: '☕', tips: ['Shade-grown needs less water', 'Critical at flowering', 'Avoid waterlogging'] },
  jute:        { method: 'Flood Irrigation',  waterPerWeek: '30–40 mm', frequency: 'Every 7–10 days',        bestTime: 'Morning',          icon: '🌿', tips: ['Thrives in moist conditions', 'Good drainage essential', 'Avoid prolonged flooding'] },
  chickpea:    { method: 'Sprinkler',         waterPerWeek: '15–20 mm', frequency: 'Every 14 days',          bestTime: 'Early morning',    icon: '🫘', tips: ['Drought tolerant crop', 'Critical at flowering & pod fill', 'Avoid over-irrigation'] },
  lentil:      { method: 'Sprinkler',         waterPerWeek: '15–20 mm', frequency: 'Every 14 days',          bestTime: 'Early morning',    icon: '🫘', tips: ['Drought tolerant', 'One pre-sowing irrigation enough', 'Critical at pod formation'] },
  kidneybeans: { method: 'Drip Irrigation',   waterPerWeek: '20–25 mm', frequency: 'Every 7–10 days',        bestTime: 'Morning',          icon: '🫘', tips: ['Sensitive to waterlogging', 'Critical at pod fill', 'Mulch to retain moisture'] },
  mungbean:    { method: 'Furrow Irrigation', waterPerWeek: '20–25 mm', frequency: 'Every 10 days',          bestTime: 'Morning',          icon: '🫘', tips: ['Short duration crop', '2–3 irrigations sufficient', 'Critical at flowering'] },
  blackgram:   { method: 'Furrow Irrigation', waterPerWeek: '20–25 mm', frequency: 'Every 10 days',          bestTime: 'Morning',          icon: '🫘', tips: ['Drought tolerant', 'Avoid excess moisture', 'Critical at pod development'] },
  mothbeans:   { method: 'Furrow Irrigation', waterPerWeek: '15–20 mm', frequency: 'Every 14 days',          bestTime: 'Morning',          icon: '🫘', tips: ['Very drought tolerant', 'Minimal irrigation needed', 'Good for arid regions'] },
  pigeonpeas:  { method: 'Furrow Irrigation', waterPerWeek: '20–25 mm', frequency: 'Every 14 days',          bestTime: 'Morning',          icon: '🫘', tips: ['Deep-rooted, drought tolerant', 'Critical at flowering', '2–3 irrigations sufficient'] },
  orange:      { method: 'Drip Irrigation',   waterPerWeek: '25–30 mm', frequency: 'Every 7 days',           bestTime: 'Morning',          icon: '🍊', tips: ['Deficit irrigation improves quality', 'Critical at fruit set', 'Avoid root zone flooding'] },
  papaya:      { method: 'Drip Irrigation',   waterPerWeek: '30–35 mm', frequency: 'Every 5–7 days',         bestTime: 'Morning',          icon: '🍈', tips: ['Sensitive to waterlogging', 'High water need in summer', 'Mulch heavily around stem'] },
  pomegranate: { method: 'Drip Irrigation',   waterPerWeek: '20–25 mm', frequency: 'Every 7 days',           bestTime: 'Morning',          icon: '🍎', tips: ['Drought tolerant once established', 'Critical at fruit development', 'Deficit irrigation improves colour'] },
  watermelon:  { method: 'Drip Irrigation',   waterPerWeek: '25–35 mm', frequency: 'Every 5–7 days',         bestTime: 'Morning',          icon: '🍉', tips: ['Reduce water at ripening for sweetness', 'Critical at vine growth', 'Avoid wetting fruits'] },
  muskmelon:   { method: 'Drip Irrigation',   waterPerWeek: '25–30 mm', frequency: 'Every 5–7 days',         bestTime: 'Morning',          icon: '🍈', tips: ['Reduce at ripening', 'Critical at flowering', 'Sandy soil drains fast — irrigate more'] },
};

const DEFAULT_PLAN: IrrigationPlan = {
  method: 'Drip Irrigation', waterPerWeek: '25–35 mm', frequency: 'Every 7 days',
  bestTime: 'Morning', icon: '🌱',
  tips: ['Enter soil data and get a crop recommendation first', 'Irrigation plan will update automatically', 'General rule: irrigate when top 5cm of soil feels dry'],
};

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function IrrigationScreen() {
  const [plan, setPlan]       = useState<IrrigationPlan>(DEFAULT_PLAN);
  const [cropName, setCropName] = useState<string | null>(null);
  const [status, setStatus]   = useState<'active' | 'no-crop'>('no-crop');

  useFocusEffect(useCallback(() => {
    // Read the last recommended crop from the module store
    // We store it in a shared variable updated by crop.tsx
    const crop = lastRecommendedCrop;
    if (crop) {
      const key = crop.toLowerCase().replace(/\s/g, '');
      const found = IRRIGATION_DB[key] ?? DEFAULT_PLAN;
      setPlan(found);
      setCropName(crop);
      setStatus('active');
    } else {
      setPlan(DEFAULT_PLAN);
      setCropName(null);
      setStatus('no-crop');
    }
  }, []));

  

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Irrigation Plan" backgroundColor={AgriColors.accentBlue} />
        <ScrollView contentContainerStyle={styles.scroll}>

          {/* Status badge */}
          <View style={[styles.statusBadge, status === 'active' ? styles.badgeActive : styles.badgeInactive]}>
            <View style={[styles.dot, { backgroundColor: status === 'active' ? AgriColors.primaryGreen : '#FFA000' }]} />
            <Text style={styles.statusText}>
              {status === 'active' ? `Active Plan — ${plan.icon} ${cropName}` : 'Get a crop recommendation first'}
            </Text>
          </View>

          {/* Main plan card */}
          <View style={styles.card}>
            <InfoRow icon="🌿" label="Recommended Crop" value={cropName ? `${plan.icon} ${cropName}` : 'Not determined yet'} />
            <View style={styles.divider} />
            <InfoRow icon="💧" label="Irrigation Method"  value={plan.method} />
            <View style={styles.divider} />
            <InfoRow icon="📏" label="Water Required"     value={plan.waterPerWeek + ' / week'} />
            <View style={styles.divider} />
            <InfoRow icon="📅" label="Frequency"          value={plan.frequency} />
            <View style={styles.divider} />
            <InfoRow icon="⏰" label="Best Time to Irrigate" value={plan.bestTime} />
          </View>

          {/* Tips card */}
          <View style={[styles.card, { marginTop: Spacing.md }]}>
            <Text style={styles.tipsTitle}>💡 Smart Irrigation Tips</Text>
            {plan.tips.map((tip, i) => (
              <View key={i} style={styles.tipRow}>
                <Text style={styles.tipBullet}>•</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>

          {/* General advice card */}
          <View style={[styles.card, { marginTop: Spacing.md }]}>
            <Text style={styles.tipsTitle}>📌 General Guidelines</Text>
            {[
              'Irrigate in early morning to reduce evaporation loss',
              'Check soil moisture before every irrigation cycle',
              'Over-irrigation causes root rot and nutrient leaching',
              'Use mulching to retain soil moisture longer',
              'Adjust frequency based on rainfall in your area',
            ].map((tip, i) => (
              <View key={i} style={styles.tipRow}>
                <Text style={styles.tipBullet}>•</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>

        </ScrollView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:      { flex: 1 },
  scroll:        { padding: Spacing.md, paddingBottom: Spacing.xl },
  statusBadge:   { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 10, marginBottom: Spacing.md },
  badgeActive:   { backgroundColor: 'rgba(57,181,74,0.12)' },
  badgeInactive: { backgroundColor: 'rgba(255,160,0,0.12)' },
  dot:           { width: 8, height: 8, borderRadius: 4 },
  statusText:    { fontSize: 13, fontWeight: '600', color: AgriColors.textPrimary },
  card:          { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.lg, ...Shadow.float },
  infoRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
  infoIcon:      { fontSize: 22, width: 32, textAlign: 'center' },
  infoContent:   { flex: 1 },
  infoLabel:     { fontSize: 12, color: AgriColors.textSecondary, marginBottom: 2 },
  infoValue:     { fontSize: 15, fontWeight: '700', color: AgriColors.textPrimary },
  divider:       { height: 1, backgroundColor: '#F0F0F0' },
  tipsTitle:     { ...Typography.headingMd, color: AgriColors.primaryGreen, marginBottom: Spacing.sm, borderLeftWidth: 3, borderLeftColor: AgriColors.primaryGreen, paddingLeft: 8 },
  tipRow:        { flexDirection: 'row', gap: 8, marginTop: 8 },
  tipBullet:     { color: AgriColors.primaryGreen, fontWeight: '700', marginTop: 1 },
  tipText:       { flex: 1, fontSize: 13, color: AgriColors.textPrimary, lineHeight: 20 },
});
