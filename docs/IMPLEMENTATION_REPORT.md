# CookSmart — Implementation Report (SQLite DB, Auth/SSO & Admin CMS Portal)

## 1. Newly Implemented Capabilities

### A. Local-First SQLite Database Layer (`cooksmart-app/src/db/`)
- **[`database.ts`](../cooksmart-app/src/db/database.ts):**
  - Opens `cooksmart.db` via `expo-sqlite` (`openDatabaseAsync`) with `PRAGMA foreign_keys = ON`.
  - Runs versioned, idempotent migrations (`PRAGMA user_version = 2`) across 6 tables:
    1. `pantry_items` (with `UNIQUE COLLATE NOCASE` on `name`)
    2. `saved_recipes` (with `CHECK` constraints + indexes on `(is_favorite, created_at DESC)` and `category`)
    3. `user_preferences`
    4. `users` (`role IN ('user', 'admin')`, `auth_provider IN ('password', 'google')`)
    5. `cms_banners` (for Admin-managed hero titles, subtitles, and image URLs)
    6. `email_templates` (`welcome`, `password-reset`)
  - Seeds initial recipes, default CMS hero banner, and email templates on first launch.
- **[`repositories.ts`](../cooksmart-app/src/db/repositories.ts):**
  - Typed repositories (`recipeRepo`, `pantryRepo`, `prefsRepo`, `userRepo`, `cmsRepo`, `emailRepo`) using `?` parameterized bindings exclusively.

### B. Authentication, Google SSO & Forgot Password (`cooksmart-app/src/services/` + `(auth)/`)
- **[`auth-service.ts`](../cooksmart-app/src/services/auth-service.ts)** & **[`auth-store.tsx`](../cooksmart-app/src/store/auth-store.tsx):**
  - Email/password login & registration with salted SHA-256 hashing (`expo-crypto`) for local/offline mode.
  - **Google SSO** via `expo-auth-session/providers/google` (PKCE flow, configured via `EXPO_PUBLIC_GOOGLE_*_CLIENT_ID`).
  - **Forgot Password** 2-step flow (`requestPasswordReset` + `confirmPasswordReset`) with 15-minute expiring 6-digit verification codes.
  - Hydration-gated session persistence using `expo-secure-store` on iOS/Android and `sessionStorage` on web.
- **Auth Screens:** [`login.tsx`](../cooksmart-app/src/app/(auth)/login.tsx), [`register.tsx`](../cooksmart-app/src/app/(auth)/register.tsx), [`forgot-password.tsx`](../cooksmart-app/src/app/(auth)/forgot-password.tsx).

### C. Web URL & Comprehensive Admin CMS Portal (`cooksmart-app/src/app/admin/`)
- **[`admin/_layout.tsx`](../cooksmart-app/src/app/admin/_layout.tsx):** Hydration-gated RBAC guard (`isAuthenticated && isAdmin`).
- **[`admin/index.tsx`](../cooksmart-app/src/app/admin/index.tsx):** Universal web/mobile Admin CMS dashboard at `/admin` with 5 sections:
  - **Overview:** Live counts of recipes, users, CMS banners, and email templates.
  - **CMS & Images:** Edit Home hero banner headline, subtitle, and image URL with live preview.
  - **Recipes:** Publish new curated recipes or delete existing ones.
  - **Users:** View users, toggle `user` ↔ `admin` roles, and suspend/activate accounts.
  - **Email Templates:** Edit `welcome` and `password-reset` subject/body templates.

### D. Updated Mobile Screens & Store
- **[`recipe-store.tsx`](../cooksmart-app/src/store/recipe-store.tsx):** Hydrates from SQLite on startup and persists `toggleSave`, `addPantryIngredient`, `removePantryIngredient`, and CMS banner updates.
- **[`(tabs)/index.tsx`](../cooksmart-app/src/app/(tabs)/index.tsx):** Renders live Admin-managed CMS hero banner, user greeting, Account/Admin shortcuts, search, category chips, and Featured Recipes carousel.
- **[`(tabs)/ingredients.tsx`](../cooksmart-app/src/app/(tabs)/ingredients.tsx)** & **[`(tabs)/recipe.tsx`](../cooksmart-app/src/app/(tabs)/recipe.tsx):** Connected to SQLite pantry & saved recipes with graceful empty states.

---

## 2. Architectural Advice: Web URL for Users & Admins

1. **One Codebase = Mobile + Web URL:** Because `cooksmart-app` uses **Expo Router** (`web.output: "server"` in `app.json`), the exact same app serves:
   - **Mobile:** iOS & Android (`npx expo start`)
   - **User Web URL:** `https://your-domain/` (e.g. `https://cooksmart.expo.app`)
   - **Admin Web Portal URL:** `https://your-domain/admin`
   Deploy to a live HTTPS URL in one command with **EAS Hosting** (`npx expo export --platform web && eas deploy`).
2. **Production Backend Recommendation (Next Step for Multi-User):**
   - Local SQLite is ideal for single-device offline cooking, **but** when multiple users log in from different devices and an Admin edits CMS banners/emails centrally, connect a **Supabase** (Auth + Postgres + Storage) or **FastAPI / ASP.NET Core** backend behind `EXPO_PUBLIC_API_BASE_URL` with `Argon2id`/`bcrypt` password hashing, server-verified JWTs, and a transactional email provider (Resend / SendGrid).
