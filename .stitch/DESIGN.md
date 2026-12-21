# CookSmart Design System

## 1. Visual Philosophy & Platform
- **App:** CookSmart — Smart Recipe & Ingredient-to-Meal Mobile App
- **Viewport:** Mobile-first (`390×844` primary frame, responsive `375px–430px` mobile shell)
- **Theme:** Clean Modern Dark Mode

## 2. Color Tokens (WCAG AA+ Verified)
| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-canvas` | `#121212` | Primary app background |
| `--bg-surface` | `#1E1E1E` | Cards, bottom nav, input fields |
| `--bg-elevated` | `#282828` | Chips, secondary buttons, active nav pill |
| `--border-subtle` | `#333333` | 1px card and input borders |
| `--primary` | `#FF8C42` | Primary CTA buttons, active states, accents |
| `--primary-hover` | `#FF741A` | Pressed/hover state for primary CTA |
| `--on-primary` | `#121212` | High-contrast dark text/icons on `#FF8C42` (7.9:1 AAA) |
| `--text-primary` | `#FFFFFF` | Headings, recipe titles, body copy (18.7:1) |
| `--text-secondary` | `#D1D5DB` | Descriptions, ingredient quantities (12.8:1) |
| `--text-muted` | `#9CA3AF` | Placeholders, metadata labels (6.8:1) |
| `--accent-success` | `#34D399` | Vegan/saved/completion badges |
| `--danger` | `#F87171` | Remove chip / error states |

## 3. Typography Scale (`ui-ux-pro-max` Locked)
- **Heading Font:** `"Varela Round", sans-serif`
- **Body Font:** `"Nunito Sans", sans-serif`
- **Scale:**
  - `H1 (Screen Title)`: `28px` / `36px` line-height, weight `700`
  - `H2 (Section Header)`: `20px` / `28px` line-height, weight `700`
  - `H3 (Card Title)`: `18px` / `24px` line-height, weight `600`
  - `Body`: `16px` / `24px` line-height, weight `400`
  - `Label / Chip / Badge`: `14px` / `20px` line-height, weight `600`

## 4. Spacing & Touch Targets (8pt Grid)
- **Base Unit:** `8px` (`8px`, `16px`, `24px`, `32px`, `40px`, `48px`)
- **Screen Padding:** `16px` horizontal, `16px` top, `96px` bottom clearance for fixed bottom nav
- **Card Padding:** `16px`, border-radius `16px`
- **Touch Targets:** Minimum `44px × 44px` on all buttons, chips, nav items, and icon buttons; minimum `8px` gap between adjacent targets.

## 5. Navigation & Motion
- **Top App Bar:** `56px` height, `44×44px` Back button (preserving history back stack) + screen title + optional action icon (`44×44px`).
- **Bottom Navigation Bar:** Fixed 4-item bar (`Home` -> `home.html`, `Ingredients` -> `ingredient-input.html`, `Recipe` -> `recipe-result.html`, `Saved` -> `saved-recipes.html`), each item `>= 44×44px` with SVG icon + label.
- **Transitions:** Smooth `200ms ease-out` opacity/transform page transitions, respecting `prefers-reduced-motion: reduce`.

## 6. Design System Notes for Stitch Generation
- **Platform:** Mobile (`390px` width, clean modern dark mobile UI)
- **Background:** `#121212`, Cards: `#1E1E1E`, Elevated Chips: `#282828`, Border: `#333333`
- **Primary Accent:** Warm Orange `#FF8C42` with `#121212` dark text on filled primary buttons for WCAG AA/AAA contrast
- **Text:** White `#FFFFFF` primary, `#D1D5DB` secondary, `#9CA3AF` muted
- **Fonts:** `Varela Round` for headings, `Nunito Sans` for body (`16px` base)
- **Grid & Targets:** Strict `8pt` (`8px/16px/24px`) spacing grid, minimum `44px` touch targets, `16px` rounded cards, crisp SVG icons (no emojis)
- **Navigation:** Top bar with `44×44px` back button + fixed 4-tab bottom navigation (`Home`, `Ingredients`, `Recipe`, `Saved`) linking `home.html`, `ingredient-input.html`, `recipe-result.html`, and `saved-recipes.html`.
