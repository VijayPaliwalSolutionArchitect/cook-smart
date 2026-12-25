/**
 * Automated Unit Tests for Smart Grocery List Diffing (`grocery-diff.ts`).
 * Run with: `node --test cooksmart-app/src/utils/grocery-diff.test.mjs`
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { findMissingIngredients } from './grocery-diff.ts';

test('findMissingIngredients excludes items already stocked in pantry (case-insensitive)', () => {
  const recipe = [
    { item: 'Chicken Breasts', quantity: '2' },
    { item: 'Cherry Tomatoes', quantity: '1 cup' },
    { item: 'Fresh Basil', quantity: '1/4 cup' },
  ];
  const pantry = ['chicken breast', 'garlic'];

  const missing = findMissingIngredients(recipe, pantry);
  assert.deepEqual(missing, [
    { item: 'Cherry Tomatoes', quantity: '1 cup' },
    { item: 'Fresh Basil', quantity: '1/4 cup' },
  ]);
});

test('findMissingIngredients returns all recipe ingredients when pantry is empty', () => {
  const recipe = [{ item: 'Pasta', quantity: '200 g' }];
  assert.deepEqual(findMissingIngredients(recipe, []), recipe);
});

test('findMissingIngredients returns empty array when all ingredients are stocked', () => {
  const recipe = [
    { item: 'Olive Oil', quantity: '2 tbsp' },
    { item: 'Garlic', quantity: '3 cloves' },
  ];
  assert.deepEqual(findMissingIngredients(recipe, ['olive oil', 'garlic']), []);
});
