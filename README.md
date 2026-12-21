# CookSmart — AI-Augmented Smart Culinary Mobile App

> **Cook smarter with what's already in your kitchen.**  
> CookSmart is an **AI-augmented mobile recipe & meal-discovery app** designed with a modern dark culinary aesthetic (`#121212` canvas, `#FF8C42` warm orange accents), crafted using **Google Stitch Loop**, **UI/UX Pro Max**, and **Gemini AI** (`gemini-2.5-flash`), and structured for **React Native / Expo** development.

---

## Vision & What We Are Building

Most recipe apps force you to shop for 15 ingredients before you can cook. **CookSmart** flips the workflow:
1. **Discover** curated dishes by mood or dietary category (`Breakfast`, `Lunch`, `Dinner`, `Dessert`, `Vegan`).
2. **Enter what you have** in your kitchen with multi-line entry, removable chips, and one-tap pantry staples.
3. **Generate a unique AI recipe** via Gemini AI with structured JSON output—complete with ingredient quantities, numbered step-by-step instructions, cooking time, servings, and difficulty badges.
4. **Save & revisit** your favorite dishes in a responsive dark-mode collection.

---

## Project Screens (4-Screen Mobile Flow)

All four mobile screens (`390px` mobile-first shell) are connected with a fixed 4-tab bottom navigation bar, predictable top-bar back-stack navigation (`history.back()` with route fallback), and `200ms ease-out` transitions (`prefers-reduced-motion` respected).

| Screen | File | Key Features |
| :--- | :--- | :--- |
| **1. Home** | [`site/public/home.html`](site/public/home.html) | Prominent search bar, **"Cook with your ingredients"** CTA, category chips (`Breakfast`, `Lunch`, `Dinner`, `Dessert`, `Vegan`), hero-style **Featured Recipes** carousel with star ratings & `"Start Cooking"` CTA, and **Popular Tonight** 2-column grid. |
| **2. Ingredient Input** | [`site/public/ingredient-input.html`](site/public/ingredient-input.html) | Multi-line ingredient textarea, interactive add/remove ingredient chips, 2-column **Quick Add** pantry staples, **Gemini AI** loading shimmer, empty-input guard, and retry-able error handling (`429`, `5xx`, timeout, malformed JSON). |
| **3. Recipe Result** | [`site/public/recipe-result.html`](site/public/recipe-result.html) | Full-bleed dish hero with floating Back & Save controls, recipe name, 3-column metadata stat cards (`Cook Time`, `Portions`, `Level`), checkable **Ingredients** with quantities, numbered **Instructions**, and **Save Recipe** toggle. |
| **4. Saved Recipes** | [`site/public/saved-recipes.html`](site/public/saved-recipes.html) | Live search bar, quick filter chips (`All`, `Under 30m`, `Vegan`), and a responsive 2-column grid of saved recipe cards with thumbnails, titles, cooking times, and bookmark toggles. |

<p align="center">
  <img src="site/public/images/featured_salmon_bowl.jpg" alt="Miso Glazed Salmon Bowl" width="22%" />
  <img src="site/public/images/recipe_skillet_chicken.jpg" alt="Garlic Herb Skillet Chicken" width="22%" />
  <img src="site/public/images/featured_shakshuka.jpg" alt="Smoky Garlic Shakshuka" width="22%" />
  <img src="site/public/images/popular_thai_curry.jpg" alt="Thai Green Curry" width="22%" />
</p>

---

## Design System & Accessibility

Locked via `ui-ux-pro-max` and persisted in [`.stitch/DESIGN.md`](.stitch/DESIGN.md) and [`site/public/tailwind.config.js`](site/public/tailwind.config.js):

- **Color Tokens (WCAG AA+ Verified):**
  - Canvas Background: `#121212`
  - Card / Nav Surface: `#1E1E1E` · Elevated Chips: `#282828` · Subtle Border: `#333333`
  - Primary Accent: `#FF8C42` (paired with `#121212` dark text on filled primary buttons for high contrast)
  - Primary Text: `#FFFFFF` · Secondary Text: `#D1D5DB` · Muted Text: `#9CA3AF`
- **Typography:** `Varela Round` (headings) + `Nunito Sans` (body, `16px` base)
- **Layout & Touch Targets:** Strict `8pt` spacing grid (`8px`, `16px`, `24px`, `32px`), minimum `44px × 44px` touch targets, `16px` card radius, SVG icons only.

---

## AI Architecture (`Gemini AI`)

- **Typed Contracts:** [`src/types/recipe.ts`](src/types/recipe.ts) defines `GenerateRecipeRequest`, `RecipeResponse`, `RecipeIngredient`, and `GeminiRecipeError`.
- **Service Layer:** [`src/services/geminiRecipeService.ts`](src/services/geminiRecipeService.ts) calls `gemini-2.5-flash:generateContent` with `responseMimeType: "application/json"` and a strict `responseSchema`:
  - Reads `process.env.EXPO_PUBLIC_GEMINI_API_KEY` (never hardcoded).
  - Enforces a `20s` `AbortController` timeout.
  - Safely parses & validates JSON via `parseRecipeResponse()`.
  - Surfaces retry-able errors for `TIMEOUT`, `RATE_LIMIT` (`429`), `SERVER_ERROR` (`5xx`), and `MALFORMED_RESPONSE`, plus graceful `EMPTY_INPUT` handling.

---

## Repository Structure

```text
CookSmart/
├── .env.example                      # Environment variable template (no real secrets)
├── .gitignore                        # Ignores .env*, node_modules, .expo, build artifacts
├── tsconfig.json                     # Strict TypeScript config for src/
├── .stitch/                          # Google Stitch Loop artifacts & design system
│   ├── DESIGN.md                     # Locked UI/UX design tokens & rules
│   ├── SITE.md                       # Sitemap & screen roadmap
│   ├── metadata.json                 # Stitch V2 project & canvas node metadata
│   ├── next-prompt.md                # Stitch Loop baton prompt
│   └── designs/                      # Raw Stitch-exported HTML screens
├── site/public/                      # Interactive 4-screen mobile web prototype
│   ├── index.html                    # Entry redirect to home.html
│   ├── home.html
│   ├── ingredient-input.html
│   ├── recipe-result.html
│   ├── saved-recipes.html
│   ├── tailwind.config.js
│   └── images/                       # Dish photography assets
└── src/                              # Shared TypeScript domain & AI service for React Native
    ├── types/recipe.ts
    └── services/geminiRecipeService.ts
```

---

## Local Development

### 1. Clone & Configure Environment

```bash
git clone https://github.com/VijayPaliwalSolutionArchitect/cook-smart.git
cd cook-smart
cp .env.example .env
```

Add your Gemini API key to `.env` (`.env` is gitignored—never commit real keys):

```env
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Preview the 4-Screen Prototype Locally

Serve `site/public` with any static server (or open `site/public/home.html` directly in Chrome):

```bash
npx serve site/public
```

To test **Generate Recipe** in the browser prototype, tap **Generate Recipe** on `ingredient-input.html` and enter your Gemini API key when prompted (stored only in browser `localStorage` for local preview).

---

## Building the Mobile App with React Native & Expo

The TypeScript models and Gemini service in `src/` are ready to drop into a **React Native (Expo)** project:

1. **Initialize Expo (latest):**
   ```bash
   npx create-expo-app@latest cooksmart-app --template tabs
   ```
2. **Copy Shared Domain & AI Service:**
   Copy `src/types/recipe.ts` and `src/services/geminiRecipeService.ts` into your Expo project's `src/` directory, and copy `.env.example` → `.env` with `EXPO_PUBLIC_GEMINI_API_KEY`.
3. **Map the 4 Screens to Expo Router Tabs + Stack:**
   - `app/(tabs)/index.tsx` → **Home** (carousel, category chips, search bar)
   - `app/(tabs)/ingredients.tsx` → **Ingredient Input** (chips, pantry quick-add, `generateRecipeFromIngredients()`)
   - `app/recipe/[id].tsx` (and `recipe` tab) → **Recipe Result** (badges, checkable ingredients, numbered steps, save toggle)
   - `app/(tabs)/saved.tsx` → **Saved Recipes** (responsive 2-column `FlatList` grid persisted with `AsyncStorage`)
4. **Apply Design Tokens:**
   Use NativeWind / Tailwind or a shared theme file matching [`.stitch/DESIGN.md`](.stitch/DESIGN.md) (`#121212` background, `#1E1E1E` surface, `#FF8C42` primary, `8pt` spacing, `minHeight: 44` touch targets).
5. **Run on Device / Emulator:**
   ```bash
   npx expo start
   ```
