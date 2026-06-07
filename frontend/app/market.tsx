import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { fetchMarketAdvice, MarketAdvice } from '../src/services/api';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import { lastRecommendedCrop } from './store';

export default function MarketScreen() {
  const [advice, setAdvice] = useState<MarketAdvice | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    load();
  }, []));

  async function load() {
    setLoading(true);
    try {
      const result = await fetchMarketAdvice({ crop: lastRecommendedCrop, district: 'Local district' });
      setAdvice(result);
    } finally {
      setLoading(false);
    }
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Market Insight" backgroundColor={AgriColors.agriOrange} />
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={AgriColors.agriOrange} />
          </View>
        ) : advice ? (
          <ScrollView contentContainerStyle={styles.scroll}>
            <View style={styles.card}>
              <View style={styles.row}>
                <Ionicons name="trending-up-outline" size={26} color={AgriColors.agriOrange} />
                <Text style={styles.title}>{advice.crop}</Text>
              </View>
              <View style={styles.metricRow}>
                <Metric label="Demand" value={advice.demand} />
                <Metric label="Trend" value={advice.price_trend} />
              </View>
              <Text style={styles.section}>Profitability Note</Text>
              <Text style={styles.note}>{advice.profitability_note}</Text>
              <Text style={styles.source}>{advice.source_note}</Text>
              <Text style={styles.source}>Updated: {advice.updated_at}</Text>
            </View>
          </ScrollView>
        ) : null}
      </SafeAreaView>
    </LandscapeBackground>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: Spacing.md, paddingBottom: Spacing.xl },
  card: { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.lg, ...Shadow.float },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  title: { ...Typography.headingMd, color: AgriColors.textPrimary, flex: 1 },
  metricRow: { flexDirection: 'row', gap: 10 },
  metric: { flex: 1, backgroundColor: 'rgba(255,140,0,0.1)', borderRadius: Radius.md, padding: 14, alignItems: 'center' },
  metricValue: { color: AgriColors.agriOrange, fontWeight: '800', fontSize: 18 },
  metricLabel: { color: AgriColors.textSecondary, fontSize: 12, marginTop: 4 },
  section: { marginTop: 18, marginBottom: 6, color: AgriColors.textPrimary, fontWeight: '800' },
  note: { ...Typography.bodySm, color: AgriColors.textSecondary, lineHeight: 20 },
  source: { fontSize: 11, color: '#777', marginTop: 12 },
});
