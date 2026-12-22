# CookSmart — Product Requirements Document (PRD)

## 1. Core Purpose & Problem Statement
Home cooks frequently stare at a fridge full of mismatched ingredients and still end up ordering takeout or letting produce expire. **CookSmart** solves the *"what can I cook right now with what I already have?"* problem by combining a fast, dark-mode mobile interface with **Gemini AI** to turn available pantry ingredients into structured, step-by-step recipes in seconds.

## 2. Target Audience & User Personas

| Persona | Profile | Primary Pain Point | CookSmart Value |
| :--- | :--- | :--- | :--- |
| **Busy Home Cook (Maya, 29)** | Works full-time, cooks weeknight dinners in 20–30 mins | Decision fatigue after work; too many complex 15-ingredient recipes | Instant recipes from 3–5 pantry items with clear prep/cook time badges |
| **Meal Prepper (Arjun, 34)** | Plans high-protein & vegetarian meals for the week | Tracking leftover ingredients and avoiding food waste | Dietary filters, servings scaling, and saved favorites for repeat prep |
| **First-Time Cook / Student (Leo, 21)** | Limited kitchen tools, basic staples | Intimidated by vague cooking blogs | Numbered, bite-sized steps and checkable ingredient quantities |

## 3. Product Goals & Success Metrics (KPIs)
- **Activation:** >= 70% of new users generate their first AI recipe within 2 minutes of opening the app.
- **Reliability:** >= 99% valid structured JSON recipe parses; < 2% unhandled API/network errors.
- **Engagement:** >= 35% of generated recipes are saved to the user's Saved Recipes collection.
- **Accessibility & UX:** 100% WCAG AA contrast compliance (`#121212` canvas, `#FF8C42` primary with `#121212` on-primary text), minimum `44×44px` touch targets, and `8pt` spacing grid.

## 4. Overall Scope
- **In Scope (MVP):**
  - 4-screen mobile app (`Home`, `Ingredient Input`, `Recipe Result`, `Saved Recipes`) built with React Native + Expo Router.
  - Gemini AI (`gemini-2.5-flash`) structured recipe generation from user-entered ingredients.
  - Local persistence (SQLite / AsyncStorage) for offline viewing of saved recipes.
- **Out of Scope (Deferred to Phase 2+):**
  - Real-time social feed, video streaming, grocery delivery checkout, and multi-device cloud sync.
