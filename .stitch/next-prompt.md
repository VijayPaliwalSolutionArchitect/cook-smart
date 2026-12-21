---
page: cooking-timer
---
CookSmart mobile hands-free Cooking Timer & Step Mode screen with large step text, countdown timer, and next/previous step controls.

**DESIGN SYSTEM (REQUIRED):**
- Platform: Mobile (390px width, clean modern dark mobile UI)
- Background: #121212, Cards: #1E1E1E, Elevated Chips: #282828, Border: #333333
- Primary Accent: Warm Orange #FF8C42 with #121212 dark text on filled primary buttons for WCAG AA/AAA contrast
- Text: White #FFFFFF primary, #D1D5DB secondary, #9CA3AF muted
- Fonts: Varela Round for headings, Nunito Sans for body (16px base)
- Grid & Targets: Strict 8pt (8px/16px/24px) spacing grid, minimum 44px touch targets, 16px rounded cards, crisp SVG icons (no emojis)
- Navigation: Top bar with 44x44px back button + fixed 4-tab bottom navigation (Home, Ingredients, Recipe, Saved) linking home.html, ingredient-input.html, recipe-result.html, and saved-recipes.html.

**Page Structure:**
1. Top app bar (56px) with 44x44px Back button returning to recipe-result.html and step progress indicator.
2. Active cooking step card (#1E1E1E, 16px radius) with large readable instruction text.
3. Circular countdown timer with Start/Pause/Reset buttons (>= 48px height, #FF8C42 primary).
4. Previous / Next Step navigation buttons (>= 48px height) and fixed 4-tab bottom navigation bar.
