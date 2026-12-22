# CookSmart — 1-Page Lean PRD (LightScope MVP)

## Problem
Home cooks waste leftover ingredients and spend too much time deciding what to cook with what is already in their kitchen.

## Target User
Busy home cooks and solo/student cooks using an iOS or Android phone who want a **zero-login, instant, offline-friendly** recipe helper.

## Core Solution
1. Open CookSmart → enter or tap available pantry ingredients.
2. Tap **Generate Recipe** → Gemini AI returns one structured, step-by-step recipe tailored to those ingredients.
3. Save favorites locally to **Expo SQLite** so they are always available offline while cooking.

## Strict MVP Boundaries (No Scope Bloat)
- **IN MVP:** Local-first pantry & saved recipes (SQLite), dietary filter chips, Gemini AI JSON recipe generation, dark-mode 4-screen UI (`Home`, `Ingredient Input`, `Recipe Result`, `Saved Recipes`).
- **NOT IN MVP:** User accounts/login, cloud backend, social sharing feeds, barcode scanning, or grocery delivery checkout.
