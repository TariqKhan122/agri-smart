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

interface CardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  onPress: () => void;
}

function DashboardCard({ title, description, icon, iconBg, onPress }: CardProps) {
  return (
    <TouchableOpacity style={styles.cardItem} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>{icon}</View>
      <View style={styles.cardTextContent}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={AgriColors.textSecondary} style={styles.chevron} />
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="User Dashboard" />
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.summaryCard}>
            <View style={styles.statsChip}>
              <Ionicons name="grid-outline" size={14} color={AgriColors.primaryGreen} />
              <Text style={styles.statsChipText}>8 Features Available</Text>
            </View>
            <Text style={styles.welcomeText}>Welcome to Agri Smart</Text>
            <Text style={styles.subtitleText}>Optimize your farm's productivity with smart analytics</Text>
          </View>

          <DashboardCard
            title="Enter Soil & Water Data"
            description="Input soil test results (pH, N, P, K) to update your land profile."
            icon={<Ionicons name="water-outline" size={24} color={AgriColors.primaryGreen} />}
            iconBg="rgba(57,181,74,0.12)"
            onPress={() => router.push('/soil')}
          />
          <DashboardCard
            title="Weather Conditions"
            description="Get real-time weather, humidity, and rainfall updates."
            icon={<Ionicons name="cloud-outline" size={24} color={AgriColors.accentBlue} />}
            iconBg="rgba(58,134,255,0.12)"
            onPress={() => router.push('/weather')}
          />
          <DashboardCard
            title="Crop Recommendation"
            description="Discover the best crops to grow based on soil and weather."
            icon={<MaterialIcons name="agriculture" size={24} color={AgriColors.agriOrange} />}
            iconBg="rgba(255,140,0,0.12)"
            onPress={() => router.push('/crop')}
          />
          <DashboardCard
            title="Irrigation Recommendation"
            description="Get smart watering schedule and quantity guides."
            icon={<MaterialIcons name="grass" size={24} color={AgriColors.primaryGreen} />}
            iconBg="rgba(57,181,74,0.10)"
            onPress={() => router.push('/irrigation')}
          />
          <DashboardCard
            title="Fertilizer Recommendation"
            description="Calculate the exact fertilizer dosage for optimal growth."
            icon={<MaterialIcons name="science" size={24} color={AgriColors.primaryGreen} />}
            iconBg="rgba(57,181,74,0.10)"
            onPress={() => router.push('/fertilizer')}
          />
          <DashboardCard
            title="Market Insights"
            description="Check crop demand, price trends, and profit margins."
            icon={<Ionicons name="trending-up-outline" size={24} color={AgriColors.agriOrange} />}
            iconBg="rgba(255,140,0,0.12)"
            onPress={() => router.push('/market')}
          />
          <DashboardCard
            title="Agri Chatbot Assistant"
            description="Ask the AI assistant for any advice or guidelines."
            icon={<Ionicons name="chatbubbles-outline" size={24} color={AgriColors.earthyBrown} />}
            iconBg="rgba(139,94,60,0.12)"
            onPress={() => router.push('/chatbot')}
          />
          <DashboardCard
            title="Edit Profile"
            description="View recommendation history and update details."
            icon={<Ionicons name="person-outline" size={24} color={AgriColors.earthyBrown} />}
            iconBg="rgba(139,94,60,0.12)"
            onPress={() => router.push('/profile')}
          />
        </ScrollView>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: 48,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  welcomeText: {
    ...Typography.headingMd,
    fontSize: 20,
    color: AgriColors.textPrimary,
    fontWeight: '700',
    marginTop: 4,
  },
  subtitleText: {
    ...Typography.bodySm,
    color: AgriColors.textSecondary,
    marginTop: 4,
    lineHeight: 20,
  },
  statsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(57,181,74,0.12)',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
    gap: 6,
  },
  statsChipText: {
    ...Typography.label,
    color: AgriColors.primaryGreen,
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 12,
    fontWeight: '700',
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    ...Shadow.card,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardTextContent: {
    flex: 1,
    marginRight: Spacing.xs,
  },
  cardTitle: {
    ...Typography.bodyLg,
    fontWeight: '700',
    color: AgriColors.textPrimary,
    marginBottom: 2,
  },
  cardDescription: {
    ...Typography.bodySm,
    color: AgriColors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  chevron: {
    marginLeft: Spacing.xs,
  },
});
