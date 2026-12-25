/**
 * Pure utility for comparing recipe ingredients against stocked pantry items.
 * Extracted so it can be unit-tested independently of React Native or SQLite.
 */

export interface DiffIngredient {
  item: string;
  quantity: string;
}

/**
 * Returns recipe ingredients that are NOT already present in `pantryIngredients`
 * (using case-insensitive substring/exact matching so "Garlic" matches "3 cloves Garlic").
 */
export function findMissingIngredients(
  recipeIngredients: DiffIngredient[],
  pantryIngredients: string[],
): DiffIngredient[] {
  const normalizedPantry = pantryIngredients
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);

  if (normalizedPantry.length === 0) {
    return recipeIngredients;
  }

  return recipeIngredients.filter((ing) => {
    const target = ing.item.trim().toLowerCase();
    if (!target) return false;
    return !normalizedPantry.some(
      (pantryItem) => target.includes(pantryItem) || pantryItem.includes(target),
    );
  });
}
