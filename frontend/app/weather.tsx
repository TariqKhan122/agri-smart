/**
 * weather.tsx — GPS auto-fetch, imports URL from config.ts
 */
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import BACKEND_URL from '../src/config';
import { setCachedLocation } from './store';

interface WeatherRowProps {
  label: string; value: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

function WeatherRow({ label, value, icon }: WeatherRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={22} color={AgriColors.accentBlue} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function WeatherScreen() {
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [city, setCity]           = useState('');
  const [temperature, setTemp]    = useState('--');
  const [humidity, setHumidity]   = useState('--');
  const [rainfall, setRainfall]   = useState('--');
  const [condition, setCondition] = useState('--');

  useEffect(() => { fetchByLocation(); }, []);

  async function fetchByLocation() {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied.\nPlease allow location in phone settings.');
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const lat = loc.coords.latitude;
      const lon = loc.coords.longitude;

      // Save to store for crop.tsx to use
      setCachedLocation(lat, lon);

      // Use local variables — not the store ones
      const res = await fetch(`${BACKEND_URL}/weather?lat=${lat}&lon=${lon}`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();

      setTemp(`${data.temperature}°C`);
      setHumidity(`${data.humidity}%`);
      setRainfall(`${data.rainfall} mm`);
      setCondition(data.weather_description || '--');
      setCity(data.city || 'Your Location');
    } catch (e: any) {
      setError('Could not fetch weather.\nCheck your internet and try again.');
    } finally {
      setLoading(false);
    }
  }

  const rows = [
    { label: 'Temperature', value: temperature, icon: 'thermometer-outline' as const },
    { label: 'Humidity',    value: humidity,    icon: 'water-outline'       as const },
    { label: 'Rainfall',    value: rainfall,    icon: 'rainy-outline'       as const },
    { label: 'Condition',   value: condition,   icon: 'cloud-outline'       as const },
  ];

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Weather Conditions" backgroundColor={AgriColors.accentBlue} />
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={AgriColors.accentBlue} />
            <Text style={styles.loadingText}>Detecting your location...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Ionicons name="cloud-offline-outline" size={52} color="#ccc" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchByLocation}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cardWrapper}>
            <View style={styles.heroCard}>
              <Ionicons name="location-outline" size={14} color={AgriColors.accentBlue} />
              <Text style={styles.heroCity}>{city}</Text>
              <Text style={styles.heroTemp}>{temperature}</Text>
              <Text style={styles.heroCondition}>{condition}</Text>
            </View>
            <View style={styles.card}>
              <FlatList
                data={rows}
                keyExtractor={i => i.label}
                contentContainerStyle={styles.listContent}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                renderItem={({ item }) => <WeatherRow {...item} />}
              />
            </View>
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchByLocation}>
              <Ionicons name="refresh-outline" size={16} color={AgriColors.accentBlue} />
              <Text style={styles.refreshText}>Refresh Location</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea:      { flex: 1 },
  center:        { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingText:   { marginTop: 12, color: AgriColors.textSecondary, textAlign: 'center' },
  errorText:     { marginTop: 12, color: '#E53935', textAlign: 'center', lineHeight: 22 },
  retryBtn:      { marginTop: 16, backgroundColor: AgriColors.accentBlue, borderRadius: Radius.md, paddingHorizontal: 28, paddingVertical: 10 },
  retryText:     { color: '#fff', fontWeight: '700', fontSize: 14 },
  cardWrapper:   { flex: 1, marginHorizontal: Spacing.md, marginVertical: Spacing.sm },
  heroCard:      { backgroundColor: 'rgba(58,134,255,0.08)', borderRadius: Radius.lg, padding: Spacing.lg, alignItems: 'center', marginBottom: Spacing.sm, ...Shadow.card },
  heroCity:      { fontSize: 13, fontWeight: '600', color: AgriColors.accentBlue, marginTop: 2, marginBottom: 6 },
  heroTemp:      { fontSize: 52, fontWeight: '700', color: AgriColors.textPrimary, lineHeight: 60 },
  heroCondition: { ...Typography.bodySm, color: AgriColors.textSecondary, marginTop: 2 },
  card:          { flex: 1, backgroundColor: '#fff', borderRadius: Radius.lg, ...Shadow.float, overflow: 'hidden' },
  listContent:   { padding: Spacing.md },
  separator:     { height: 1, backgroundColor: '#F0F0F0' },
  row:           { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  iconCircle:    { width: 42, height: 42, borderRadius: Radius.full, backgroundColor: 'rgba(58,134,255,0.10)', alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  label:         { flex: 1, ...Typography.bodyLg, fontWeight: '600', color: '#222' },
  value:         { ...Typography.bodyLg, color: AgriColors.accentBlue, fontWeight: '700' },
  refreshBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 10, padding: 8 },
  refreshText:   { color: AgriColors.accentBlue, fontSize: 13, fontWeight: '600' },
});
