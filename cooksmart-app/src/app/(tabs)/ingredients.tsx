import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { generateRecipeFromIngredients } from '@/services/gemini-recipe-service';
import { useRecipeStore } from '@/store/recipe-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';
import { GeminiRecipeError } from '@/types/recipe';

const PANTRY_STAPLES = ['Garlic', 'Spinach', 'Pasta', 'Eggs', 'Lemon', 'Onion'];
const SAMPLE_PANTRY = ['Chicken Breast', 'Cherry Tomatoes', 'Garlic', 'Fresh Basil', 'Pasta'];
const DIETARY_CHIPS = ['Quick <20m', 'High-Protein', 'Vegetarian', 'Vegan', 'Jain', 'Gluten-Free'] as const;

export default function IngredientInputScreen() {
  const router = useRouter();
  const {
    pantryIngredients,
    addPantryIngredient,
    removePantryIngredient,
    setActiveRecipe,
  } = useRecipeStore();
  const [inputText, setInputText] = useState('');
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRetryable, setIsRetryable] = useState(false);

  const toggleDietary = (tag: string) => {
    setSelectedDietary((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleFillSamplePantry = async () => {
    setErrorMessage(null);
    for (const item of SAMPLE_PANTRY) {
      await addPantryIngredient(item);
    }
  };

  const handleAddFromInput = async () => {
    const parts = inputText
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    setErrorMessage(null);
    for (const part of parts) {
      await addPantryIngredient(part);
    }
    setInputText('');
  };

  const handleGenerate = async () => {
    setErrorMessage(null);
    setIsRetryable(false);

    const pendingParts = inputText
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of pendingParts) {
      await addPantryIngredient(part);
    }
    if (pendingParts.length > 0) setInputText('');

    const combined = Array.from(new Set([...pantryIngredients, ...pendingParts]));
    if (combined.length === 0) {
      setErrorMessage('Please add at least one ingredient before generating a recipe.');
      return;
    }

    setIsLoading(true);
    try {
      const recipe = await generateRecipeFromIngredients({
        ingredients: combined,
        dietaryPreference: selectedDietary.length > 0 ? selectedDietary.join(', ') : undefined,
      });
      setActiveRecipe(recipe);
      router.push('/(tabs)/recipe');
    } catch (err) {
      if (err instanceof GeminiRecipeError) {
        setErrorMessage(err.message);
        setIsRetryable(err.retryable);
      } else {
        setErrorMessage('Something went wrong. Please tap Retry.');
        setIsRetryable(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.backButton}
          >
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <Text style={styles.title}>What's in your kitchen?</Text>
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.label}>Add ingredients (comma or line separated)</Text>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            multiline
            numberOfLines={3}
            placeholder="e.g., Chicken, cherry tomatoes, garlic..."
            placeholderTextColor={colors.textMuted}
            style={styles.textArea}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add ingredients"
            onPress={handleAddFromInput}
            style={styles.addBtn}
          >
            <Text style={styles.addBtnText}>Add to Pantry</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>
              Active Pantry ({pantryIngredients.length})
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fill Sample Pantry"
              onPress={handleFillSamplePantry}
              style={styles.sampleBtn}
            >
              <Text style={styles.sampleBtnText}>Fill Sample Pantry</Text>
            </Pressable>
          </View>
          <View style={styles.chipWrap}>
            {pantryIngredients.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item}`}
                onPress={() => removePantryIngredient(item)}
                style={styles.activeChip}
              >
                <Text style={styles.activeChipText}>{item} ×</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dietary & Time Preferences</Text>
          <View style={styles.chipWrap}>
            {DIETARY_CHIPS.map((tag) => {
              const active = selectedDietary.includes(tag);
              return (
                <Pressable
                  key={tag}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => toggleDietary(tag)}
                  style={[styles.stapleChip, active && styles.dietaryChipActive]}
                >
                  <Text style={[styles.stapleChipText, active && styles.dietaryChipTextActive]}>
                    {tag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Add Staples</Text>
          <View style={styles.chipWrap}>
            {PANTRY_STAPLES.map((staple) => (
              <Pressable
                key={staple}
                accessibilityRole="button"
                accessibilityLabel={`Add ${staple}`}
                onPress={() => {
                  setErrorMessage(null);
                  addPantryIngredient(staple);
                }}
                style={styles.stapleChip}
              >
                <Text style={styles.stapleChipText}>+ {staple}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {isLoading && (
          <View style={styles.shimmerCard} accessibilityLiveRegion="polite">
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.shimmerText}>
              Generating your unique recipe with Gemini AI...
            </Text>
          </View>
        )}

        {errorMessage && (
          <View style={styles.errorCard} accessibilityLiveRegion="assertive">
            <Text style={styles.errorText}>{errorMessage}</Text>
            {isRetryable && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry generating recipe"
                onPress={handleGenerate}
                style={styles.retryBtn}
              >
                <Text style={styles.retryBtnText}>Retry</Text>
              </Pressable>
            )}
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Generate Recipe"
          disabled={isLoading}
          onPress={handleGenerate}
          style={[styles.generateBtn, isLoading && styles.generateBtnDisabled]}
        >
          <Text style={styles.generateBtnText}>
            {isLoading ? 'Generating...' : 'Generate Recipe'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  scrollContent: { padding: spacing.sm, gap: spacing.md, paddingBottom: spacing.xl },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  backButton: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: { ...typography.label, color: colors.textPrimary },
  title: { ...typography.h2, color: colors.textPrimary, flex: 1 },
  inputCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  label: { ...typography.label, color: colors.textSecondary },
  textArea: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.elevated,
    borderRadius: radius.chip,
    padding: spacing.xs,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  addBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: { ...typography.label, color: colors.primary, fontWeight: '700' },
  section: { gap: spacing.xs },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs },
  sampleBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
  },
  sampleBtnText: { ...typography.label, color: colors.primary, fontWeight: '700' },
  dietaryChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dietaryChipTextActive: { color: colors.onPrimary, fontWeight: '700' },
  sectionTitle: { ...typography.h3, color: colors.textPrimary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  activeChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
  },
  activeChipText: { ...typography.label, color: colors.textPrimary },
  stapleChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
  },
  stapleChipText: { ...typography.label, color: colors.textSecondary },
  shimmerCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  shimmerText: { ...typography.label, color: colors.textMuted, flex: 1 },
  errorCard: {
    backgroundColor: colors.surface,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  errorText: { ...typography.label, color: colors.textPrimary },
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
  retryBtnText: { ...typography.label, color: colors.primary, fontWeight: '700' },
  generateBtn: {
    minHeight: 52,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  generateBtnDisabled: { opacity: 0.6 },
  generateBtnText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
});
