import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LandscapeBackground from '../src/components/LandscapeBackground';
import SectionHeader from '../src/components/SectionHeader';
import { askAgriBot, ChatContext } from '../src/services/api';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import {
  lastCropRecommendation,
  lastFertilizerRecommendation,
  lastRecommendedCrop,
  savedSoilData,
} from './store';

type ChatMessage = { id: string; role: 'farmer' | 'assistant'; text: string };

const STARTER_SUGGESTIONS = [
  'Why was this crop selected?',
  'Explain the fertilizer recommendation',
  'What do N, P, and K mean?',
];

export default function ChatbotScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'I can explain crop and fertilizer recommendations, soil nutrients, pH, rainfall, irrigation, and sustainable farming.',
    },
  ]);
  const [suggestions, setSuggestions] = useState(STARTER_SUGGESTIONS);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const context = useMemo<ChatContext>(() => ({
    crop: lastRecommendedCrop,
    recommended_crop: lastCropRecommendation?.recommended_crop ?? lastRecommendedCrop,
    crop_confidence_pct: lastCropRecommendation?.confidence_pct ?? null,
    crop_top3: lastCropRecommendation?.top3 ?? null,
    expected_yield_potential: lastCropRecommendation?.expected_yield_potential ?? null,
    recommended_planting_time: lastCropRecommendation?.recommended_planting_time ?? null,
    recommended_fertilizer: lastFertilizerRecommendation?.recommended_fertilizer ?? null,
    fertilizer_confidence_pct: lastFertilizerRecommendation?.confidence_pct ?? null,
    fertilizer_top3: lastFertilizerRecommendation?.top3 ?? null,
    fertilizer_input_summary: lastFertilizerRecommendation?.input_summary ?? null,
    soil: savedSoilData,
    weather: lastCropRecommendation?.weather_used ?? null,
  }), [messages.length]);

  async function send(textFromChip?: string) {
    const text = (textFromChip ?? input).trim();
    if (!text || loading) return;

    const farmerMsg: ChatMessage = { id: `${Date.now()}-f`, role: 'farmer', text };
    setMessages(prev => [farmerMsg, ...prev]);
    setInput('');
    setLoading(true);

    try {
      const res = await askAgriBot({
        message: text,
        session_id: sessionId,
        crop: lastRecommendedCrop,
        context,
      });
      setSessionId(res.session_id);
      setSuggestions(res.suggestions.length ? res.suggestions : STARTER_SUGGESTIONS);
      setMessages(prev => [{ id: `${Date.now()}-a`, role: 'assistant', text: res.answer }, ...prev]);
    } catch (e: any) {
      setMessages(prev => [
        {
          id: `${Date.now()}-e`,
          role: 'assistant',
          text: e.message || 'I could not reach the assistant service. Please check the backend connection.',
        },
        ...prev,
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <LandscapeBackground>
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <SectionHeader title="Agri Assistant" backgroundColor={AgriColors.earthyBrown} />

        <View style={styles.contextBar}>
          <Ionicons name="sparkles-outline" size={16} color={AgriColors.earthyBrown} />
          <Text style={styles.contextText}>
            {lastRecommendedCrop ? `Using latest crop: ${lastRecommendedCrop}` : 'Run crop recommendation to give me more context'}
          </Text>
        </View>

        <FlatList
          inverted
          data={messages}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'farmer' ? styles.farmer : styles.assistant]}>
              <Text style={item.role === 'farmer' ? styles.farmerText : styles.assistantText}>{item.text}</Text>
            </View>
          )}
        />

        {loading ? (
          <View style={styles.typing}>
            <ActivityIndicator size="small" color={AgriColors.earthyBrown} />
            <Text style={styles.typingText}>Assistant is thinking...</Text>
          </View>
        ) : null}

        <View style={styles.suggestionRow}>
          {suggestions.map(item => (
            <TouchableOpacity key={item} style={styles.suggestionChip} onPress={() => send(item)}>
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask a farming question"
            placeholderTextColor="#999"
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => send()} activeOpacity={0.8} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="send" size={18} color="#fff" />}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LandscapeBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  contextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.92)',
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    ...Shadow.card,
  },
  contextText: { flex: 1, color: AgriColors.textSecondary, fontSize: 12, fontWeight: '600' },
  list: { padding: Spacing.md, paddingBottom: Spacing.sm },
  bubble: { maxWidth: '84%', borderRadius: Radius.lg, padding: 12, marginBottom: 10, ...Shadow.card },
  farmer: { alignSelf: 'flex-end', backgroundColor: AgriColors.primaryGreen },
  assistant: { alignSelf: 'flex-start', backgroundColor: '#fff' },
  farmerText: { color: '#fff', ...Typography.bodySm, lineHeight: 20 },
  assistantText: { color: AgriColors.textPrimary, ...Typography.bodySm, lineHeight: 20 },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.md,
    marginBottom: 6,
  },
  typingText: { color: AgriColors.textSecondary, fontSize: 12 },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  suggestionChip: {
    backgroundColor: '#fff',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...Shadow.card,
  },
  suggestionText: { color: AgriColors.earthyBrown, fontSize: 12, fontWeight: '700' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    backgroundColor: '#fff',
    padding: Spacing.sm,
    margin: Spacing.md,
    borderRadius: Radius.lg,
    ...Shadow.float,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    color: AgriColors.textPrimary,
    paddingHorizontal: 8,
    paddingVertical: 9,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: AgriColors.earthyBrown,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
