/**
 * crop.tsx — Crop Recommendation with database history saving
 */
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import BACKEND_URL from '../src/config';
import { saveCropRecord } from './database';
import { cachedLat, cachedLon, savedSoilData, setLastRecommendedCrop } from './store';

interface CropItem { name: string; score: number; }

function tierLabel(pct: number) {
  if (pct >= 80) return 'Excellent';
  if (pct >= 60) return 'Good';
  return 'Fair';
}

function CropCard({ name, suitability, rank }: { name: string; suitability: number; rank: number }) {
  const pct  = Math.round(suitability);
  const tier = tierLabel(pct);
  return (
    <View style={[styles.card, rank === 1 && styles.cardTop]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cropName}>
          {rank === 1 ? '🥇 ' : rank === 2 ? '🥈 ' : '🥉 '}{name}
        </Text>
        <View style={styles.tierBadge}>
          <Text style={styles.tierText}>{tier}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{pct}%</Text>
        </View>
      </View>
      <Text style={styles.suitabilityLabel}>SUITABILITY</Text>
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${Math.min(pct, 100)}%` }]} />
      </View>
    </View>
  );
}

export default function CropRecommendationScreen() {
  const [crops, setCrops]           = useState<CropItem[]>([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [locationInfo, setLocationInfo] = useState('');
  const [plantingTime, setPlantingTime] = useState('');
  const [yieldPotential, setYieldPotential] = useState('');

  useFocusEffect(useCallback(() => { fetchRecommendation(); }, []));

  async function fetchRecommendation() {
    setLoading(true);
    setError(null);

    const soil = savedSoilData ?? { N: 90, P: 42, K: 43, ph: 6.5 };
    const body: any = { N: soil.N, P: soil.P, K: soil.K, ph: soil.ph };

    if (cachedLat !== null && cachedLon !== null) {
      body.latitude  = cachedLat;
      body.longitude = cachedLon;
    } else {
      body.city_name = 'Lahore';
    }

    try {
      const res = await fetch(`${BACKEND_URL}/predict-with-location`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Prediction failed');
      }
      const data = await res.json();
      const mapped: CropItem[] = data.top3.map((item: any) => ({
        name:  item.crop.charAt(0).toUpperCase() + item.crop.slice(1),
        score: item.confidence_pct,
      }));

      setCrops(mapped);
      setPlantingTime(data.recommended_planting_time || '');
      setYieldPotential(data.expected_yield_potential || '');

      if (mapped.length > 0) {
        setLastRecommendedCrop(mapped[0].name, {
          recommended_crop: data.recommended_crop,
          confidence_pct: data.confidence_pct,
          top3: data.top3,
          weather_used: data.weather_used,
          expected_yield_potential: data.expected_yield_potential,
          recommended_planting_time: data.recommended_planting_time,
        });

        // Save to database history
        const loc = data.weather_used?.city ?? (cachedLat ? 'GPS Location' : 'Lahore');
        setLocationInfo(loc);
        await saveCropRecord({
          recommendedCrop : mapped[0].name,
          confidencePct   : mapped[0].score,
          top3            : data.top3,
          location        : loc,
          soilData        : soil,
        });
      }
    } catch (e: any) {
      setError(e.message || 'Could not get recommendation. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Crop Recommendation" backgroundColor={AgriColors.agriOrange} />
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={AgriColors.agriOrange} />
            <Text style={styles.loadingText}>Analysing soil & weather data...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Ionicons name="alert-circle-outline" size={52} color="#ccc" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchRecommendation}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {locationInfo ? <Text style={styles.locationNote}>📍 Weather from: {locationInfo}</Text> : null}
            {plantingTime || yieldPotential ? (
              <View style={styles.summaryCard}>
                {yieldPotential ? <Text style={styles.summaryText}>Yield potential: {yieldPotential}</Text> : null}
                {plantingTime ? <Text style={styles.summaryText}>Planting time: {plantingTime}</Text> : null}
              </View>
            ) : null}
            {!savedSoilData && (
              <Text style={styles.sampleNote}>
                ℹ️ Using sample soil values — enter your soil data for accurate results
              </Text>
            )}
            <FlatList
              data={crops}
              keyExtractor={i => i.name}
              contentContainerStyle={styles.listContent}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              renderItem={({ item, index }) => (
                <CropCard name={item.name} suitability={item.score} rank={index + 1} />
              )}
            />
          </>
        )}
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:         { flex: 1 },
  center:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingText:      { marginTop: 12, color: AgriColors.textSecondary, textAlign: 'center' },
  errorText:        { marginTop: 12, color: '#E53935', textAlign: 'center', lineHeight: 22 },
  retryBtn:         { marginTop: 16, backgroundColor: AgriColors.agriOrange, borderRadius: Radius.md, paddingHorizontal: 28, paddingVertical: 10 },
  retryText:        { color: '#fff', fontWeight: '700', fontSize: 14 },
  locationNote:     { textAlign: 'center', fontSize: 12, color: AgriColors.textSecondary, marginTop: 8, marginBottom: 2 },
  sampleNote:       { textAlign: 'center', fontSize: 11, color: '#E65100', marginHorizontal: 16, marginBottom: 4, lineHeight: 16 },
  summaryCard:      { backgroundColor: '#fff', borderRadius: Radius.md, marginHorizontal: Spacing.md, marginTop: 8, padding: 10, ...Shadow.card },
  summaryText:      { textAlign: 'center', color: AgriColors.textPrimary, fontSize: 13, fontWeight: '600', lineHeight: 20 },
  listContent:      { padding: Spacing.md },
  separator:        { height: Spacing.md },
  card:             { backgroundColor: '#fff', borderRadius: Radius.lg, padding: Spacing.lg, borderLeftWidth: 4, borderLeftColor: AgriColors.primaryGreen, ...Shadow.card },
  cardTop:          { borderLeftColor: AgriColors.agriOrange },
  cardHeader:       { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  cropName:         { ...Typography.headingMd, color: AgriColors.textPrimary, flex: 1 },
  tierBadge:        { backgroundColor: 'rgba(57,181,74,0.12)', borderRadius: Radius.full, paddingHorizontal: 9, paddingVertical: 3, marginRight: 6 },
  tierText:         { color: AgriColors.primaryGreen, fontSize: 12, fontWeight: '600' },
  badge:            { backgroundColor: AgriColors.primaryGreen, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText:        { color: '#fff', fontSize: 13, fontWeight: '700' },
  suitabilityLabel: { ...Typography.label, color: '#888', marginBottom: Spacing.xs },
  progressBg:       { height: 14, backgroundColor: AgriColors.lightGrey, borderRadius: Radius.full, overflow: 'hidden' },
  progressFill:     { height: 14, backgroundColor: AgriColors.primaryGreen, borderRadius: Radius.full },
});
