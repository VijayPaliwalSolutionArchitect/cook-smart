# CookSmart — Test Plan & QA Checklist

## 1. Device & Layout Compatibility
- [ ] Verify layout on small phones (`375×667` iPhone SE), standard phones (`390×844` iPhone 15), and large Android phones (`412×915`).
- [ ] Confirm safe-area insets (`SafeAreaView`) prevent notch or home-indicator overlap.
- [ ] Verify all interactive touch targets are `>= 44×44px` with at least `8px` spacing.
- [ ] Confirm WCAG AA contrast on `#121212` background and `#121212` text on `#FF8C42` buttons.

## 2. Functional & AI Edge Cases
- [ ] **Empty Ingredient Guard:** Tapping **Generate Recipe** with zero chips and empty input shows inline error and makes **zero** network requests.
- [ ] **Duplicate Chip Prevention:** Adding `"Garlic"` twice (case-insensitive) keeps only one chip.
- [ ] **Loading Shimmer:** Shimmer renders immediately and disables the **Generate Recipe** button until completion.
- [ ] **Timeout (20s):** Simulated slow network aborts cleanly and shows a **Retry** button.
- [ ] **HTTP 429 / 5xx:** Displays friendly retry-able error message without crashing.
- [ ] **Malformed JSON:** Truncated or non-JSON Gemini output is caught by `parseRecipeResponse()` and shows a retry-able error.

## 3. Offline & Permissions Behavior
- [ ] **Offline Mode:** Home, Saved Recipes, and previously saved Recipe Details remain viewable with Airplane Mode enabled.
- [ ] **Offline AI Trigger:** Tapping **Generate Recipe** offline shows a friendly network error with **Retry**.
- [ ] **Phase 2 Camera/Barcode:** Graceful permission prompt + settings deep-link when camera access is denied.
