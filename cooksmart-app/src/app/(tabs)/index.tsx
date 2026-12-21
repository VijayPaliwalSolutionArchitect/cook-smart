import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { DEFAULT_RECIPES, useRecipeStore } from '@/store/recipe-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Vegan'] as const;

export default function HomeScreen() {
  const router = useRouter();
  const { setActiveRecipe } = useRecipeStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Dinner');

  const filteredRecipes = DEFAULT_RECIPES.filter((recipe) => {
    const matchesSearch =
      !searchQuery.trim() ||
      recipe.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchesCategory =
      !selectedCategory ||
      selectedCategory === 'Dinner' ||
      recipe.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brandLabel}>CookSmart</Text>
            <Text style={styles.title}>Good evening</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Saved Recipes"
            onPress={() => router.push('/(tabs)/saved')}
            style={styles.iconButton}
          >
            <Text style={styles.iconText}>Saved</Text>
          </Pressable>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search recipes or ingredients..."
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Search recipes or ingredients"
            style={styles.searchInput}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cook with your ingredients"
          onPress={() => router.push('/(tabs)/ingredients')}
          style={styles.primaryCta}
        >
          <Text style={styles.primaryCtaText}>Cook with your ingredients</Text>
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedCategory(category)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Recipes</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselRow}
        >
          {filteredRecipes.map((recipe) => (
            <Pressable
              key={recipe.id}
              accessibilityRole="button"
              accessibilityLabel={`Open ${recipe.name}`}
              onPress={() => {
                setActiveRecipe(recipe);
                router.push('/(tabs)/recipe');
              }}
              style={styles.featuredCard}
            >
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{recipe.cookingTimeMinutes} mins</Text>
              </View>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {recipe.name}
              </Text>
              <Text style={styles.cardMeta}>
                {recipe.servings} servings · {recipe.difficulty}
              </Text>
              <View style={styles.cardPill}>
                <Text style={styles.cardPillText}>Start Cooking</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  scrollContent: { padding: spacing.sm, gap: spacing.md, paddingBottom: spacing.xl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandLabel: { ...typography.label, color: colors.primary },
  title: { ...typography.h1, color: colors.textPrimary },
  iconButton: {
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
  iconText: { ...typography.label, color: colors.textPrimary },
  searchContainer: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    paddingHorizontal: spacing.sm,
    minHeight: 48,
    justifyContent: 'center',
  },
  searchInput: { ...typography.body, color: colors.textPrimary, minHeight: MIN_TOUCH_TARGET },
  primaryCta: {
    minHeight: 52,
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  primaryCtaText: { ...typography.h3, color: colors.onPrimary, fontWeight: '700' },
  chipRow: { gap: spacing.xs },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.label, color: colors.textSecondary },
  chipTextActive: { color: colors.onPrimary, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { ...typography.h2, color: colors.textPrimary },
  carouselRow: { gap: spacing.sm },
  featuredCard: {
    width: 260,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.elevated,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { ...typography.label, color: colors.primary, fontSize: 12 },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  cardMeta: { ...typography.label, color: colors.textMuted },
  cardPill: {
    marginTop: spacing.xs,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardPillText: { ...typography.label, color: colors.onPrimary, fontWeight: '700' },
});
