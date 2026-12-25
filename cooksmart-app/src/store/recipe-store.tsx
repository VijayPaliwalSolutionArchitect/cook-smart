/**
 * SQLite-Backed Recipe, Pantry & CMS Store.
 * Hydrates from `expo-sqlite` on startup and writes through on every mutation.
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CmsBannerRecord,
  cmsRepo,
  GroceryItemRecord,
  groceryRepo,
  pantryRepo,
  recipeRepo,
} from '@/db/repositories';
import { RecipeResponse } from '@/types/recipe';
import { findMissingIngredients } from '@/utils/grocery-diff';

interface RecipeContextValue {
  isHydrated: boolean;
  activeRecipe: RecipeResponse | null;
  setActiveRecipe: (recipe: RecipeResponse) => void;
  savedRecipes: RecipeResponse[];
  pantryIngredients: string[];
  groceryItems: GroceryItemRecord[];
  cmsBanners: CmsBannerRecord[];
  isSaved: (id: string) => boolean;
  toggleSave: (recipe: RecipeResponse) => Promise<void>;
  addPantryIngredient: (name: string) => Promise<void>;
  removePantryIngredient: (name: string) => Promise<void>;
  addMissingToGroceryList: (recipe: RecipeResponse) => Promise<number>;
  toggleGroceryItem: (id: number, checked: boolean) => Promise<void>;
  clearCheckedGrocery: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const RecipeContext = createContext<RecipeContextValue | null>(null);

export function RecipeProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [savedRecipes, setSavedRecipes] = useState<RecipeResponse[]>([]);
  const [activeRecipe, setActiveRecipe] = useState<RecipeResponse | null>(null);
  const [pantryIngredients, setPantryIngredients] = useState<string[]>([]);
  const [groceryItems, setGroceryItems] = useState<GroceryItemRecord[]>([]);
  const [cmsBanners, setCmsBanners] = useState<CmsBannerRecord[]>([]);

  const refreshAll = useCallback(async () => {
    const [recipes, pantry, grocery, banners] = await Promise.all([
      recipeRepo.listSaved(),
      pantryRepo.list(),
      groceryRepo.list(),
      cmsRepo.listBanners(),
    ]);
    setSavedRecipes(recipes);
    setActiveRecipe((prev) => prev ?? recipes[0] ?? null);
    setPantryIngredients(pantry.map((p) => p.name));
    setGroceryItems(grocery);
    setCmsBanners(banners.filter((b) => b.is_active === 1));
  }, []);

  useEffect(() => {
    refreshAll().finally(() => setIsHydrated(true));
  }, [refreshAll]);

  const isSaved = (id: string) => savedRecipes.some((r) => r.id === id);

  const toggleSave = async (recipe: RecipeResponse) => {
    const currentlySaved = isSaved(recipe.id);
    if (currentlySaved) {
      await recipeRepo.remove(recipe.id);
      setSavedRecipes((prev) => prev.filter((r) => r.id !== recipe.id));
    } else {
      await recipeRepo.upsert(recipe, true);
      setSavedRecipes((prev) => [recipe, ...prev.filter((r) => r.id !== recipe.id)]);
    }
  };

  const addPantryIngredient = async (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    await pantryRepo.add(clean);
    setPantryIngredients((prev) =>
      prev.some((i) => i.toLowerCase() === clean.toLowerCase()) ? prev : [clean, ...prev],
    );
  };

  const removePantryIngredient = async (name: string) => {
    await pantryRepo.removeByName(name);
    setPantryIngredients((prev) =>
      prev.filter((i) => i.toLowerCase() !== name.trim().toLowerCase()),
    );
  };

  const addMissingToGroceryList = async (recipe: RecipeResponse): Promise<number> => {
    const missing = findMissingIngredients(recipe.ingredients, pantryIngredients);
    if (missing.length === 0) return 0;
    await groceryRepo.addMany(missing);
    setGroceryItems(await groceryRepo.list());
    return missing.length;
  };

  const toggleGroceryItem = async (id: number, checked: boolean) => {
    await groceryRepo.toggleChecked(id, checked);
    setGroceryItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: checked ? 1 : 0 } : item)),
    );
  };

  const clearCheckedGrocery = async () => {
    await groceryRepo.clearChecked();
    setGroceryItems((prev) => prev.filter((item) => item.checked === 0));
  };

  return (
    <RecipeContext.Provider
      value={{
        isHydrated,
        activeRecipe,
        setActiveRecipe,
        savedRecipes,
        pantryIngredients,
        groceryItems,
        cmsBanners,
        isSaved,
        toggleSave,
        addPantryIngredient,
        removePantryIngredient,
        addMissingToGroceryList,
        toggleGroceryItem,
        clearCheckedGrocery,
        refreshAll,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipeStore(): RecipeContextValue {
  const ctx = useContext(RecipeContext);
  if (!ctx) throw new Error('useRecipeStore must be used inside RecipeProvider');
  return ctx;
}
