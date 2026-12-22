# CookSmart — User Stories & Acceptance Criteria

## US-01: Discover Recipes by Category & Search
**As a** busy home cook,  
**I want to** browse featured recipes and filter by category chips (`Breakfast`, `Lunch`, `Dinner`, `Dessert`, `Vegan`) or search keywords,  
**So that** I can quickly find meal inspiration.

- **Acceptance Criteria (Pass/Fail):**
  - **PASS:** Tapping any category chip highlights it in `#FF8C42` (with `#121212` text) and filters visible recipes.
  - **PASS:** Typing in the search bar updates results immediately without layout shift.
  - **FAIL:** Any chip or button is smaller than `44×44px` or fails WCAG AA contrast.

## US-02: Enter Available Ingredients
**As a** home cook with leftover ingredients,  
**I want to** type multiple ingredients or tap quick-add pantry staples and remove mistakes with one tap,  
**So that** I can tell the AI exactly what is in my kitchen.

- **Acceptance Criteria (Pass/Fail):**
  - **PASS:** Comma- or newline-separated entries split into individual removable chips without duplicates.
  - **PASS:** Tapping **Generate Recipe** with zero ingredients shows a clear inline validation message and does **not** call the API.

## US-03: Generate a Unique AI Recipe
**As a** user,  
**I want to** tap **Generate Recipe** and receive one complete, structured recipe tailored to my ingredients,  
**So that** I can start cooking right away.

- **Acceptance Criteria (Pass/Fail):**
  - **PASS:** While waiting, a loading shimmer is visible and the CTA is disabled to prevent duplicate calls.
  - **PASS:** On success, the app navigates to Recipe Result showing name, cook time badge, servings badge, ingredients with quantities, and numbered steps.
  - **PASS:** On timeout (20s), `429`, `5xx`, or malformed JSON, a friendly error banner with a **Retry** button appears without crashing.

## US-04: Save & Revisit Favorite Recipes Offline
**As a** meal prepper,  
**I want to** save generated recipes and view them in a 2-column grid,  
**So that** I can cook them again even without internet access.

- **Acceptance Criteria (Pass/Fail):**
  - **PASS:** Tapping **Save Recipe** toggles the saved state and adds the recipe to the **Saved Recipes** grid.
  - **PASS:** Tapping a saved card opens its full details in **Recipe Result**; tapping **Back** returns cleanly to **Saved Recipes**.
