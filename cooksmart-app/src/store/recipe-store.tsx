import React, { createContext, useContext, useState } from 'react';
import { RecipeResponse } from '@/types/recipe';

export const DEFAULT_RECIPES: RecipeResponse[] = [
  {
    id: 'skillet-chicken',
    name: 'Garlic Herb Skillet Chicken & Cherry Tomatoes',
    cookingTimeMinutes: 25,
    servings: 2,
    difficulty: 'Easy',
    category: 'Dinner',
    ingredients: [
      { item: 'Chicken Breasts', quantity: '2' },
      { item: 'Cherry Tomatoes', quantity: '1 cup' },
      { item: 'Olive Oil', quantity: '2 tbsp' },
      { item: 'Garlic', quantity: '3 cloves' },
      { item: 'Fresh Basil', quantity: '1/4 cup' },
    ],
    steps: [
      'Pat the chicken breasts dry and season both sides with salt and cracked black pepper.',
      'Warm olive oil in a large skillet over medium-high heat and sear chicken 5–6 minutes per side.',
      'Reduce heat to medium, add cherry tomatoes and minced garlic, and cook 4 minutes until blistered.',
      'Return chicken to the skillet, spoon pan sauce over the top, scatter fresh basil, and serve.',
    ],
  },
  {
    id: 'miso-salmon',
    name: 'Miso Glazed Salmon Bowl',
    cookingTimeMinutes: 20,
    servings: 2,
    difficulty: 'Easy',
    category: 'Dinner',
    ingredients: [
      { item: 'Salmon Fillets', quantity: '2' },
      { item: 'White Miso Paste', quantity: '2 tbsp' },
      { item: 'Steamed Jasmine Rice', quantity: '2 cups' },
      { item: 'Avocado', quantity: '1' },
    ],
    steps: [
      'Whisk miso paste with 1 tbsp warm water and brush generously over salmon fillets.',
      'Broil or pan-sear salmon for 8–10 minutes until caramelized and flaky.',
      'Serve over warm steamed rice topped with sliced avocado and sesame seeds.',
    ],
  },
  {
    id: 'thai-curry',
    name: 'Creamy Vegan Thai Green Curry',
    cookingTimeMinutes: 25,
    servings: 3,
    difficulty: 'Easy',
    category: 'Vegan',
    ingredients: [
      { item: 'Coconut Milk', quantity: '1 can' },
      { item: 'Green Curry Paste', quantity: '2 tbsp' },
      { item: 'Baby Spinach & Snap Peas', quantity: '2 cups' },
      { item: 'Firm Tofu', quantity: '200 g' },
    ],
    steps: [
      'Sauté green curry paste in a splash of coconut milk for 2 minutes until fragrant.',
      'Pour in remaining coconut milk and cubed tofu, simmering for 10 minutes.',
      'Fold in snap peas and spinach for 3 minutes until bright green and tender.',
    ],
  },
];

interface RecipeContextValue {
  activeRecipe: RecipeResponse;
  setActiveRecipe: (recipe: RecipeResponse) => void;
  savedRecipes: RecipeResponse[];
  isSaved: (id: string) => boolean;
  toggleSave: (recipe: RecipeResponse) => void;
}

const RecipeContext = createContext<RecipeContextValue | null>(null);

export function RecipeProvider({ children }: { children: React.ReactNode }) {
  const [activeRecipe, setActiveRecipe] = useState<RecipeResponse>(DEFAULT_RECIPES[0]);
  const [savedRecipes, setSavedRecipes] = useState<RecipeResponse[]>(DEFAULT_RECIPES);

  const isSaved = (id: string) => savedRecipes.some((r) => r.id === id);

  const toggleSave = (recipe: RecipeResponse) => {
    setSavedRecipes((prev) =>
      prev.some((r) => r.id === recipe.id)
        ? prev.filter((r) => r.id !== recipe.id)
        : [recipe, ...prev],
    );
  };

  return (
    <RecipeContext.Provider
      value={{ activeRecipe, setActiveRecipe, savedRecipes, isSaved, toggleSave }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipeStore(): RecipeContextValue {
  const ctx = useContext(RecipeContext);
  if (!ctx) {
    throw new Error('useRecipeStore must be used inside RecipeProvider');
  }
  return ctx;
}
