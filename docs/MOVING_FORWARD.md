# CookSmart — Moving Forward Guide, Database Roadmap & Tech Playbook

> **Audience:** First-time React Native / Expo developers & project contributors.  
> This document audits **what is already built**, explains **every tool and technology** in plain English, and lays out the **exact next steps—especially for the Database (DB) layer**.

---

## 1. Current State Audit: What Has Been Developed

### A. Design & Interactive Web Prototype (`site/public/` + `.stitch/`)
- **Design System:** Locked via `ui-ux-pro-max` and persisted in [`.stitch/DESIGN.md`](../.stitch/DESIGN.md) (`#121212` canvas, `#1E1E1E` surface, `#FF8C42` warm orange primary with `#121212` dark text for WCAG AA+ contrast, `8pt` spacing grid, `>=44px` touch targets).
- **4-Screen Stitch Prototype:** `home.html`, `ingredient-input.html`, `recipe-result.html`, and `saved-recipes.html` with dish photography, back-stack navigation, and live Gemini AI testing in the browser.

### B. React Native + Expo Mobile App (`cooksmart-app/`)
- **SDK & Stack:** Expo SDK 58 (`expo ~58.1.4`), React Native `0.88.2`, React `19.3.0`, Expo Router `~58.1.1`, TypeScript `~6.0.3`.
- **Navigation (`src/app/`):**
  - `_layout.tsx` — Root Stack + `SafeAreaProvider` + `RecipeProvider`.
  - `(tabs)/_layout.tsx` — 4-tab bottom navigation (`Home`, `Ingredients`, `Recipe`, `Saved`).
- **4 Native Screens (`src/app/(tabs)/`):**
  - `index.tsx` (**Home**) — Search bar, category chips (`Breakfast`, `Lunch`, `Dinner`, `Dessert`, `Vegan`), Featured Recipes carousel, and `"Cook with your ingredients"` CTA.
  - `ingredients.tsx` (**Ingredient Input**) — Multi-line entry, add/remove chips, quick-add pantry staples, loading shimmer (`ActivityIndicator`), empty-input guard, retry-able error banner, and **Generate Recipe** button.
  - `recipe.tsx` (**Recipe Result**) — Back button, recipe title, cook time & servings badges, ingredients with quantities, numbered steps, and **Save Recipe** toggle.
  - `saved.tsx` (**Saved Recipes**) — Responsive 2-column `FlatList` grid of saved recipes with unsave toggle.
- **AI Service Layer:**
  - `src/types/recipe.ts` — Typed `GenerateRecipeRequest`, `RecipeResponse`, and `GeminiRecipeError`.
  - `src/services/gemini-recipe-service.ts` — Calls `gemini-2.5-flash` with `responseSchema` (forced JSON), `20s` timeout, and `parseRecipeResponse()` validation.
- **Current State Store (`src/store/recipe-store.tsx`):**
  - Uses React `useState` in memory (`DEFAULT_RECIPES`).

### C. Current Gaps (What Is NOT Done Yet)
1. **Disk Space & `node_modules`:** `cooksmart-app/node_modules` could not finish installing because `C:` ran out of disk space (`ENOSPC`).
2. **Database Persistence (Critical Next Engineering Step):**
   - `expo-sqlite` is **not** installed in `cooksmart-app/package.json` yet.
   - Because `recipe-store.tsx` only uses in-memory `useState`, **closing the app erases** all AI-generated recipes, saved favorites, pantry items, and dietary preferences.
3. **Dietary Filter Wiring:** Dietary toggles (`Vegan`, `Jain`, `High-Protein`, `<20 mins`) are not yet persisted or passed into `generateRecipeFromIngredients({ ingredients, dietaryPreference })`.

---

## 2. Database Roadmap: Moving Forward on the DB Side

CookSmart uses a **Local-First Architecture** (see [`docs/LightScope/03_LOCAL_SQLITE_SCHEMA.md`](./LightScope/03_LOCAL_SQLITE_SCHEMA.md)). That means the database lives **inside the user's phone**—giving us **$0 server cost**, **millisecond reads**, and **100% offline cooking**.

### Step-by-Step DB Implementation Plan

```mermaid
flowchart LR
    Boot["App Launch (_layout.tsx)"] --> Init["db/database.ts: Open cooksmart.db + Run Migrations"]
    Init --> Seed["Seed DEFAULT_RECIPES if saved_recipes is empty"]
    Seed --> Hydrate["RecipeProvider loads saved_recipes & pantry_items into React state"]
    Hydrate --> Actions["User Adds Ingredient / Saves Recipe"]
    Actions --> Write["Parameterized SQL INSERT / DELETE -> Update State"]
```

1. **Install `expo-sqlite` (and optional `AsyncStorage`):**
   ```powershell
   cd cooksmart-app
   npx --yes @expo/agent-cli@latest install expo-sqlite
   ```
   *(Using `@expo/agent-cli install` guarantees the package version matches Expo SDK 58.)*

2. **Create `src/db/database.ts` (Connection + Versioned Migrations):**
   - Open `SQLite.openDatabaseAsync('cooksmart.db')`.
   - Check `PRAGMA user_version` so schema upgrades never wipe user data.
   - Create the 3 tables:
     - `pantry_items` (`id`, `name`, `category`, `quantity`, `expiry_date`, `created_at`)
     - `saved_recipes` (`id`, `title`, `prep_time`, `servings`, `difficulty`, `ingredients_json`, `instructions_json`, `is_favorite`, `created_at`)
     - `user_preferences` (`key`, `value`)
   - On first launch (`COUNT(*) = 0`), seed `DEFAULT_RECIPES` so Saved Recipes isn't empty for new users.

3. **Create Repository Helpers (`src/db/recipe-repository.ts`, `src/db/pantry-repository.ts`):**
   - **Rule:** Always use **parameterized queries** (`?` placeholders) like `db.runAsync('DELETE FROM saved_recipes WHERE id = ?', [id])`—never string concatenation (`"... " + id`), which causes SQL injection or crashes on apostrophes (like `"Chef's Pick"`).
   - Serialize `ingredients` and `steps` arrays with `JSON.stringify` on write and `JSON.parse` safely on read.

4. **Connect `src/store/recipe-store.tsx` to SQLite:**
   - Add `isHydrated` loading state on mount (`useEffect` → load `saved_recipes` + `pantry_items`).
   - Update `toggleSave(recipe)` to write `INSERT OR REPLACE` / `DELETE` to SQLite *and* update React state.
   - Persist `ingredients` chips in `pantry_items` so the user's kitchen list survives app restarts.

5. **Phase 2 (Only When Needed): Optional Cloud Sync:**
   - If users later ask for login and multi-device sync, add **Supabase** (PostgreSQL + Auth) using the relational ERD in [`docs/architecture/DATABASE_ERD.md`](./architecture/DATABASE_ERD.md) and sync SQLite changes in the background.

---

## 3. Tech & Tools Playbook (Explained for Beginners)

| Tool / Tech | What It Does | Why We Use It in CookSmart |
| :--- | :--- | :--- |
| **React Native** | Builds real iOS & Android apps using React and TypeScript. | Write UI once in TypeScript instead of maintaining separate Swift (iOS) and Kotlin (Android) codebases. |
| **Expo (SDK 58)** | A toolkit & runtime on top of React Native. | Lets you test on your phone in seconds with **Expo Go** (QR code) without configuring Xcode or Android Studio first. |
| **Expo Router** | File-based navigation (`src/app/`). | Every file in `src/app/` automatically becomes a screen/route. `_layout.tsx` defines the Stack or Bottom Tabs cleanly. |
| **TypeScript** | JavaScript with compile-time type checking. | Catches typos (e.g., `cookingTimeMinutes` vs `cookTime`) in your editor before the app ever crashes on a phone. |
| **Google Stitch** | AI UI design canvas & HTML/CSS generator. | Rapidly designs and iterates on all 4 screens visually (`stitch-loop`), then exports consistent tokens we port to React Native. |
| **UI/UX Pro Max** | Design intelligence & accessibility rule engine. | Locks typography, `8pt` spacing, `44px` minimum touch targets, and WCAG AA contrast so the app feels polished, not generic. |
| **Gemini AI (`2.5-flash`)** | Google's fast multimodal LLM API. | Generates unique recipes from any pantry list. Using `responseSchema` forces predictable JSON so the UI never breaks. |
| **Expo SQLite** | Built-in on-device relational database. | Stores saved recipes and pantry items locally—zero hosting cost, works offline in the kitchen. |
| **`.env` + `EXPO_PUBLIC_*`** | Environment variable configuration. | Keeps your `EXPO_PUBLIC_GEMINI_API_KEY` out of GitHub and source files. `.gitignore` blocks `.env` from ever being committed. |

---

## 4. Immediate Action Checklist (In Order)

1. **Free 2–5 GB on `C:`**, then install dependencies in `cooksmart-app/`:
   ```powershell
   cd c:\Vijay-Projects\001-New-Projects\CookSmart\cooksmart-app
   npm cache clean --force
   Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
   npm install
   ```
2. **Add your rotated Gemini API key** to `cooksmart-app/.env`:
   ```powershell
   copy .env.example .env
   ```
3. **Launch Expo & scan the QR code with Expo Go:**
   ```powershell
   npx expo start
   ```
4. **Next Coding Milestone — Wire SQLite:**
   Run `npx --yes @expo/agent-cli@latest install expo-sqlite`, implement `src/db/database.ts` + repositories, and connect `src/store/recipe-store.tsx` so saved recipes and pantry items persist offline across restarts.
