import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';

interface TileProps {
  title: string;
  icon: React.ReactNode;
  iconBg: string;
  onPress: () => void;
}

function DashboardTile({ title, icon, iconBg, onPress }: TileProps) {
  return (
    <TouchableOpacity style={styles.tile} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>{icon}</View>
      <Text style={styles.tileTitle}>{title}</Text>
      <Ionicons name="chevron-forward" size={20} color="rgba(0,0,0,0.3)" />
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="User Dashboard" />
        <View style={styles.cardWrapper}>
          <View style={styles.statsChip}>
            <Ionicons name="grid-outline" size={14} color={AgriColors.primaryGreen} />
            <Text style={styles.statsChipText}>8 Features Available</Text>
          </View>
          <View style={styles.card}>
            <ScrollView contentContainerStyle={styles.listContent}>
              <DashboardTile
                title="Enter Soil & Water Data"
                icon={<Ionicons name="water-outline" size={22} color={AgriColors.primaryGreen} />}
                iconBg="rgba(57,181,74,0.12)"
                onPress={() => router.push('/soil')}
              />
              <DashboardTile
                title="Weather Conditions"
                icon={<Ionicons name="cloud-outline" size={22} color={AgriColors.accentBlue} />}
                iconBg="rgba(58,134,255,0.12)"
                onPress={() => router.push('/weather')}
              />
              <DashboardTile
                title="Crop Recommendation"
                icon={<MaterialIcons name="agriculture" size={22} color={AgriColors.agriOrange} />}
                iconBg="rgba(255,140,0,0.12)"
                onPress={() => router.push('/crop')}
              />
              <DashboardTile
                title="Irrigation Recommendation"
                icon={<MaterialIcons name="grass" size={22} color={AgriColors.primaryGreen} />}
                iconBg="rgba(57,181,74,0.10)"
                onPress={() => router.push('/irrigation')}
              />
              <DashboardTile
                title="Fertilizer Recommendation"
                icon={<MaterialIcons name="science" size={22} color={AgriColors.primaryGreen} />}
                iconBg="rgba(57,181,74,0.10)"
                onPress={() => router.push('/fertilizer')}
              />
              <DashboardTile
                title="Market Insights"
                icon={<Ionicons name="trending-up-outline" size={22} color={AgriColors.agriOrange} />}
                iconBg="rgba(255,140,0,0.12)"
                onPress={() => router.push('/market')}
              />
              <DashboardTile
                title="Agri Chatbot Assistant"
                icon={<Ionicons name="chatbubbles-outline" size={22} color={AgriColors.earthyBrown} />}
                iconBg="rgba(139,94,60,0.12)"
                onPress={() => router.push('/chatbot')}
              />
              <DashboardTile
                title="Edit Profile"
                icon={<Ionicons name="person-outline" size={22} color={AgriColors.earthyBrown} />}
                iconBg="rgba(139,94,60,0.12)"
                onPress={() => router.push('/profile')}
              />
            </ScrollView>
          </View>
        </View>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  cardWrapper: {
    flex: 1,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.sm,
  },
  statsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(57,181,74,0.12)',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: Spacing.sm,
    gap: 5,
  },
  statsChipText: {
    ...Typography.label,
    color: AgriColors.primaryGreen,
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 12,
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    ...Shadow.float,
    overflow: 'hidden',
  },
  listContent: {
    padding: Spacing.sm,
  },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 22,
    marginVertical: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  tileTitle: {
    flex: 1,
    ...Typography.bodyLg,
    fontWeight: '600',
    color: '#222',
  },
});
