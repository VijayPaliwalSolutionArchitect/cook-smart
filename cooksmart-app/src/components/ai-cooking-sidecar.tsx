/**
 * Interactive AI Cooking Sidecar ("Ask Chef AI").
 *
 * Allows users to ask contextual questions about the currently active recipe
 * (ingredient swaps, serving scaling, dietary adaptations) and optionally
 * apply AI-modified recipes directly back into the Recipe Result screen.
 */

import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { askCookingSidecar } from '@/services/gemini-recipe-service';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';
import { GeminiRecipeError, RecipeResponse, SidecarResponse } from '@/types/recipe';

const QUICK_PROMPTS = [
  'Scale to 4 servings',
  'Make it vegetarian',
  'Swap missing herb',
  'Air fryer adaptation',
] as const;

interface AiCookingSidecarProps {
  visible: boolean;
  recipe: RecipeResponse;
  onClose: () => void;
  onApplyRecipe: (updated: RecipeResponse) => void;
}

export function AiCookingSidecar({
  visible,
  recipe,
  onClose,
  onApplyRecipe,
}: AiCookingSidecarProps) {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRetryable, setIsRetryable] = useState(false);
  const [reply, setReply] = useState<SidecarResponse | null>(null);

  const runQuery = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) {
      setError('Type a question or tap a quick suggestion below.');
      setIsRetryable(false);
      return;
    }

    setError(null);
    setIsRetryable(false);
    setIsLoading(true);
    try {
      const res = await askCookingSidecar({ recipe, question: clean });
      setReply(res);
    } catch (err) {
      if (err instanceof GeminiRecipeError) {
        setError(err.message);
        setIsRetryable(err.retryable);
      } else {
        setError('Chef AI could not respond. Tap Retry.');
        setIsRetryable(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.brand}>Chef AI Sidecar</Text>
            <Text style={styles.recipeName} numberOfLines={1}>
              {recipe.name}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close Chef AI Sidecar"
            onPress={onClose}
            style={styles.closeBtn}
          >
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionLabel}>Quick Actions</Text>
          <View style={styles.chipWrap}>
            {QUICK_PROMPTS.map((preset) => (
              <Pressable
                key={preset}
                accessibilityRole="button"
                disabled={isLoading}
                onPress={() => {
                  setQuestion(preset);
                  runQuery(preset);
                }}
                style={styles.chip}
              >
                <Text style={styles.chipText}>{preset}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.sectionLabel}>Ask anything about this dish</Text>
            <TextInput
              value={question}
              onChangeText={setQuestion}
              multiline
              placeholder="e.g., I don't have fresh basil, what can I use?"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ask Chef AI"
              disabled={isLoading}
              onPress={() => runQuery(question)}
              style={[styles.askBtn, isLoading && styles.disabledBtn]}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={styles.askBtnText}>Ask Chef AI</Text>
              )}
            </Pressable>
          </View>

          {error && (
            <View style={styles.errorCard} accessibilityLiveRegion="assertive">
              <Text style={styles.errorText}>{error}</Text>
              {isRetryable && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => runQuery(question)}
                  style={styles.retryBtn}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              )}
            </View>
          )}

          {reply && (
            <View style={styles.replyCard}>
              <Text style={styles.replyHeader}>Chef AI Suggestion</Text>
              <Text style={styles.replyBody}>{reply.answer}</Text>

              {reply.updatedRecipe && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Apply updated recipe"
                  onPress={() => {
                    onApplyRecipe(reply.updatedRecipe!);
                    onClose();
                  }}
                  style={styles.applyBtn}
                >
                  <Text style={styles.applyBtnText}>
                    Apply "{reply.updatedRecipe.name}" ({reply.updatedRecipe.servings} servings)
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    gap: spacing.xs,
  },
  headerTitleWrap: { flex: 1 },
  brand: { ...typography.label, color: colors.primary },
  recipeName: { ...typography.h3, color: colors.textPrimary },
  closeBtn: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: { ...typography.label, color: colors.textPrimary },
  content: { padding: spacing.sm, gap: spacing.md, paddingBottom: spacing.xl },
  sectionLabel: { ...typography.label, color: colors.textSecondary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
  },
  chipText: { ...typography.label, color: colors.textPrimary },
  inputCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.elevated,
    borderRadius: radius.chip,
    padding: spacing.xs,
    minHeight: 84,
    textAlignVertical: 'top',
  },
  askBtn: {
    minHeight: 48,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.6 },
  askBtnText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
  errorCard: {
    backgroundColor: colors.surface,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  errorText: { ...typography.label, color: colors.danger },
  retryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.primary,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  retryText: { ...typography.label, color: colors.primary, fontWeight: '700' },
  replyCard: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  replyHeader: { ...typography.label, color: colors.primary },
  replyBody: { ...typography.body, color: colors.textPrimary },
  applyBtn: {
    minHeight: 48,
    borderRadius: radius.chip,
    backgroundColor: colors.accentSuccess,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  applyBtnText: { ...typography.label, color: colors.onPrimary, fontWeight: '700' },
});
