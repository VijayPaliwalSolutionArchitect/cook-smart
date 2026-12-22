# CookSmart — MVP Features & Functions List (LightScope)

1. **Pantry Manager**
   - Add, edit, and delete ingredients via multi-line input and removable chips.
   - One-tap quick-add for common staples (`Garlic`, `Spinach`, `Pasta`, `Eggs`, `Lemon`, `Onion`).
   - Optional expiry tags to prioritize ingredients that should be used soon.

2. **Dietary Filters**
   - Toggleable chips & preferences (`Vegan`, `Vegetarian`, `Jain`, `High-Protein`, `Quick < 20 mins`).
   - Persisted locally so the user doesn't re-select preferences every session.

3. **AI Recipe Generator**
   - Sends current pantry list + active dietary filters to Gemini (`gemini-2.5-flash`).
   - Returns structured JSON: recipe title, ingredients with quantities, prep/cook time, servings, difficulty, and numbered step-by-step instructions.
   - Includes shimmer loading state, empty-input guard, and retry-able error handling.

4. **Cookbook / Favorites (Offline Mode)**
   - One-tap **Save Recipe** stores the recipe locally in **Expo SQLite**.
   - Browse saved recipes in a responsive 2-column grid even with zero internet connection.
