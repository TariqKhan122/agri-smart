import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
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
import { askAgriBot, ChatContext } from '../src/services/api';
import { AgriColors, Radius, Shadow, Spacing, Typography } from '../src/theme';
import {
  lastCropRecommendation,
  lastFertilizerRecommendation,
  lastRecommendedCrop,
  savedSoilData,
} from './store';

type ChatMessage = { id: string; role: 'farmer' | 'assistant'; text: string; isError?: boolean };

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

  const flatListRef = useRef<FlatList<ChatMessage>>(null);

  const messagesLength = messages.length;
  useEffect(() => {
    if (messagesLength > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    }
  }, [messagesLength]);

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
          isError: true,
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
        <SectionHeader title="Agri Assistant" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >

          <View style={styles.contextBar}>
            <Ionicons name="sparkles-outline" size={16} color={AgriColors.earthyBrown} />
            <Text style={styles.contextText}>
              {lastRecommendedCrop ? `Using latest crop: ${lastRecommendedCrop}` : 'Run crop recommendation to give me more context'}
            </Text>
          </View>

          <FlatList
            ref={flatListRef}
            inverted
            data={messages}
            keyExtractor={item => item.id}
            style={styles.messagesList}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              if (item.isError) {
                return (
                  <View style={styles.errorBubble}>
                    <View style={styles.errorHeader}>
                      <Ionicons name="alert-circle" size={16} color="#E53E3E" />
                      <Text style={styles.errorTitle}>System Message</Text>
                    </View>
                    <Text style={styles.errorText}>{item.text}</Text>
                  </View>
                );
              }
              return (
                <View style={[styles.bubble, item.role === 'farmer' ? styles.farmer : styles.assistant]}>
                  <Text style={item.role === 'farmer' ? styles.farmerText : styles.assistantText}>{item.text}</Text>
                </View>
              );
            }}
          />

          {loading ? (
            <View style={styles.typing}>
              <ActivityIndicator size="small" color={AgriColors.earthyBrown} />
              <Text style={styles.typingText}>Assistant is thinking...</Text>
            </View>
          ) : null}

          {suggestions.length > 0 && (
            <View style={styles.suggestionContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestionScroll}
                keyboardShouldPersistTaps="handled"
              >
                {suggestions.map(item => (
                  <TouchableOpacity key={item} style={styles.suggestionChip} onPress={() => send(item)} activeOpacity={0.8}>
                    <Text style={styles.suggestionText}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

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
        </KeyboardAvoidingView>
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
  messagesList: {
    flex: 1,
  },
  list: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    ...Shadow.card,
  },
  farmer: {
    alignSelf: 'flex-end',
    backgroundColor: AgriColors.primaryGreen,
    borderTopLeftRadius: Radius.md,
    borderTopRightRadius: Radius.md,
    borderBottomLeftRadius: Radius.md,
    borderBottomRightRadius: 2,
  },
  assistant: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderTopLeftRadius: Radius.md,
    borderTopRightRadius: Radius.md,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: Radius.md,
  },
  farmerText: { color: '#fff', ...Typography.bodySm, lineHeight: 20 },
  assistantText: { color: AgriColors.textPrimary, ...Typography.bodySm, lineHeight: 20 },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.md,
    marginBottom: 12,
  },
  typingText: { color: AgriColors.textSecondary, fontSize: 12 },
  suggestionContainer: {
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  suggestionScroll: {
    paddingHorizontal: Spacing.md,
    gap: 8,
    flexDirection: 'row',
  },
  suggestionChip: {
    backgroundColor: '#fff',
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  suggestionText: { color: AgriColors.earthyBrown, fontSize: 12, fontWeight: '600' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    backgroundColor: '#fff',
    padding: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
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
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: AgriColors.earthyBrown,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBubble: {
    alignSelf: 'center',
    width: '90%',
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FED7D7',
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    ...Shadow.card,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  errorTitle: {
    color: '#C53030',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  errorText: {
    color: '#9B2C2C',
    ...Typography.bodySm,
    lineHeight: 18,
  },
});
