import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AiCookingSidecar } from '@/components/ai-cooking-sidecar';
import { useRecipeStore } from '@/store/recipe-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';

export default function RecipeResultScreen() {
  const router = useRouter();
  const { activeRecipe, setActiveRecipe, isSaved, toggleSave, addMissingToGroceryList } = useRecipeStore();
  const [sidecarOpen, setSidecarOpen] = useState(false);
  const [groceryNotice, setGroceryNotice] = useState<string | null>(null);

  if (!activeRecipe) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.emptyWrap}>
          <Text style={styles.recipeTitle}>No Recipe Selected</Text>
          <Text style={styles.topTitle}>
            Generate a recipe from your ingredients or pick one from Home.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/(tabs)/ingredients')}
            style={styles.saveBtn}
          >
            <Text style={styles.saveBtnText}>Go to Ingredients</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const saved = isSaved(activeRecipe.id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.backButton}
          >
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <Text style={styles.topTitle}>Recipe Details</Text>
        </View>

        <Text style={styles.recipeTitle}>{activeRecipe.name}</Text>

        <View style={styles.badgeRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{activeRecipe.cookingTimeMinutes} mins</Text>
            <Text style={styles.statLabel}>Cook Time</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {activeRecipe.servings} {activeRecipe.servings === 1 ? 'serving' : 'servings'}
            </Text>
            <Text style={styles.statLabel}>Portions</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{activeRecipe.difficulty}</Text>
            <Text style={styles.statLabel}>Level</Text>
          </View>
        </View>

        {activeRecipe.nutrition && (
          <View style={styles.macroRow}>
            <View style={styles.macroPill}>
              <Text style={styles.macroText}>{activeRecipe.nutrition.calories} kcal</Text>
            </View>
            <View style={styles.macroPill}>
              <Text style={styles.macroText}>{activeRecipe.nutrition.proteinGrams}g Protein</Text>
            </View>
            <View style={styles.macroPill}>
              <Text style={styles.macroText}>{activeRecipe.nutrition.carbsGrams}g Carbs</Text>
            </View>
            <View style={styles.macroPill}>
              <Text style={styles.macroText}>{activeRecipe.nutrition.fatGrams}g Fat</Text>
            </View>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: saved }}
          onPress={() => toggleSave(activeRecipe)}
          style={[styles.saveBtn, saved && styles.saveBtnActive]}
        >
          <Text style={styles.saveBtnText}>
            {saved ? 'Saved to Recipes' : 'Save Recipe'}
          </Text>
        </Pressable>

        {/* Sprint 1: Hands-Free Cook Mode + Interactive AI Cooking Sidecar */}
        <View style={styles.actionRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start Hands-Free Cook Mode"
            onPress={() => router.push('/cook-mode')}
            style={styles.cookModeBtn}
          >
            <Text style={styles.cookModeText}>Start Cook Mode</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ask Chef AI Sidecar"
            onPress={() => setSidecarOpen(true)}
            style={styles.sidecarBtn}
          >
            <Text style={styles.sidecarText}>Ask Chef AI</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.ingredientsHeader}>
            <Text style={styles.sectionTitle}>
              Ingredients ({activeRecipe.ingredients.length})
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                const added = await addMissingToGroceryList(activeRecipe);
                setGroceryNotice(
                  added > 0
                    ? `Added ${added} missing item${added === 1 ? '' : 's'} to Grocery List.`
                    : 'All ingredients are already in your pantry!',
                );
              }}
              style={styles.groceryBtn}
            >
              <Text style={styles.groceryBtnText}>+ Missing to Grocery</Text>
            </Pressable>
          </View>
          {groceryNotice && <Text style={styles.groceryNotice}>{groceryNotice}</Text>}
          {activeRecipe.ingredients.map((ing, idx) => (
            <View key={`${ing.item}-${idx}`} style={styles.ingredientRow}>
              <Text style={styles.ingredientItem}>{ing.item}</Text>
              <Text style={styles.ingredientQty}>{ing.quantity}</Text>
            </View>
          ))}
        </View>

        <View style={styles.stepsSection}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          {activeRecipe.steps.map((step, idx) => (
            <View key={`step-${idx}`} style={styles.stepCard}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{idx + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <AiCookingSidecar
        visible={sidecarOpen}
        recipe={activeRecipe}
        onClose={() => setSidecarOpen(false)}
        onApplyRecipe={(updated) => setActiveRecipe(updated)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  emptyWrap: { flex: 1, padding: spacing.md, justifyContent: 'center', gap: spacing.sm },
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
  topTitle: { ...typography.h3, color: colors.textSecondary },
  recipeTitle: { ...typography.h1, color: colors.textPrimary },
  badgeRow: { flexDirection: 'row', gap: spacing.xs },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.xs,
    alignItems: 'center',
  },
  statValue: { ...typography.label, color: colors.primary, fontWeight: '700' },
  statLabel: { ...typography.label, color: colors.textMuted, fontSize: 12 },
  macroRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  macroPill: {
    backgroundColor: colors.elevated,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  macroText: { ...typography.label, color: colors.textSecondary, fontSize: 12 },
  ingredientsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  groceryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
  },
  groceryBtnText: { ...typography.label, color: colors.primary, fontSize: 13 },
  groceryNotice: { ...typography.label, color: colors.accentSuccess },
  saveBtn: {
    minHeight: 48,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnActive: { backgroundColor: colors.accentSuccess },
  saveBtnText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: spacing.xs },
  cookModeBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.card,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cookModeText: { ...typography.label, color: colors.primary, fontWeight: '700' },
  sidecarBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sidecarText: { ...typography.label, color: colors.textPrimary, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  sectionTitle: { ...typography.h2, color: colors.textPrimary },
  ingredientRow: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingVertical: 6,
  },
  ingredientItem: { ...typography.body, color: colors.textPrimary, flex: 1 },
  ingredientQty: { ...typography.label, color: colors.textSecondary },
  stepsSection: { gap: spacing.xs },
  stepCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBadgeText: { ...typography.label, color: colors.onPrimary, fontWeight: '700' },
  stepText: { ...typography.body, color: colors.textSecondary, flex: 1 },
});
