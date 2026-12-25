import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useRecipeStore } from '@/store/recipe-store';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '@/theme/tokens';

export default function SavedRecipesScreen() {
  const router = useRouter();
  const {
    savedRecipes,
    groceryItems,
    setActiveRecipe,
    toggleSave,
    toggleGroceryItem,
    clearCheckedGrocery,
  } = useRecipeStore();
  const [viewMode, setViewMode] = useState<'saved' | 'grocery'>('saved');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.backButton}
          >
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <Text style={styles.title}>
            {viewMode === 'saved'
              ? `Saved Recipes (${savedRecipes.length})`
              : `Grocery List (${groceryItems.length})`}
          </Text>
        </View>

        <View style={styles.segmentRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setViewMode('saved')}
            style={[styles.segmentBtn, viewMode === 'saved' && styles.segmentBtnActive]}
          >
            <Text style={[styles.segmentText, viewMode === 'saved' && styles.segmentTextActive]}>
              Saved ({savedRecipes.length})
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setViewMode('grocery')}
            style={[styles.segmentBtn, viewMode === 'grocery' && styles.segmentBtnActive]}
          >
            <Text style={[styles.segmentText, viewMode === 'grocery' && styles.segmentTextActive]}>
              Grocery List ({groceryItems.length})
            </Text>
          </Pressable>
        </View>

        {viewMode === 'saved' ? (
          <FlatList
            data={savedRecipes}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  No saved recipes yet. Generate or explore a recipe and tap Save!
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.name}`}
                onPress={() => {
                  setActiveRecipe(item);
                  router.push('/(tabs)/recipe');
                }}
                style={styles.gridCard}
              >
                <Text style={styles.cardTime}>{item.cookingTimeMinutes} mins</Text>
                <Text style={styles.cardName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Unsave ${item.name}`}
                  onPress={() => toggleSave(item)}
                  style={styles.unsaveBtn}
                >
                  <Text style={styles.unsaveText}>Saved</Text>
                </Pressable>
              </Pressable>
            )}
          />
        ) : (
          <FlatList
            data={groceryItems}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              groceryItems.some((g) => g.checked === 1) ? (
                <Pressable onPress={clearCheckedGrocery} style={styles.clearBtn}>
                  <Text style={styles.clearBtnText}>Clear Checked Items</Text>
                </Pressable>
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  Your grocery list is empty. Open any recipe and tap "+ Missing to Grocery".
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const isChecked = item.checked === 1;
              return (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isChecked }}
                  onPress={() => toggleGroceryItem(item.id, !isChecked)}
                  style={styles.groceryRow}
                >
                  <Text style={[styles.groceryItemText, isChecked && styles.groceryItemDone]}>
                    {isChecked ? '☑' : '☐'} {item.item}
                  </Text>
                  <Text style={styles.groceryQty}>{item.quantity}</Text>
                </Pressable>
              );
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  container: { flex: 1, padding: spacing.sm, gap: spacing.sm },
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
  segmentRow: { flexDirection: 'row', gap: spacing.xs },
  segmentBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmentText: { ...typography.label, color: colors.textSecondary },
  segmentTextActive: { color: colors.onPrimary, fontWeight: '700' },
  listContent: { gap: spacing.sm, paddingBottom: spacing.xl },
  gridRow: { gap: spacing.sm },
  gridCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
    gap: spacing.xs,
    minHeight: 148,
    justifyContent: 'space-between',
  },
  cardTime: { ...typography.label, color: colors.primary, fontSize: 12 },
  cardName: { ...typography.h3, color: colors.textPrimary, fontSize: 16 },
  unsaveBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unsaveText: { ...typography.label, color: colors.primary },
  clearBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.chip,
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearBtnText: { ...typography.label, color: colors.primary, fontWeight: '700' },
  groceryRow: {
    minHeight: MIN_TOUCH_TARGET,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: radius.chip,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  groceryItemText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  groceryItemDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  groceryQty: { ...typography.label, color: colors.textSecondary },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
  },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
});
