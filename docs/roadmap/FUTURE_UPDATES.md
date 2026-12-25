# CookSmart — Future Updates & Phase 2+ Roadmap

> **Taxonomy:** `docs/roadmap/FUTURE_UPDATES.md`  
> **Scope:** Post-Sprint 1 enhancements covering cloud infrastructure, SaaS operations, native mobile polish, and Store/Web deployment.

---

## 1. Completed Baseline (MVP + Sprint 1)
All core local-first and client-demo features are now implemented in `cooksmart-app/`:
- **4-Screen Dark Culinary App** (`Home`, `Ingredient Input`, `Recipe Result`, `Saved Recipes` + `Grocery List`)
- **Gemini AI Integration** (`gemini-2.5-flash` structured JSON with nutrition macros + **Ask Chef AI Sidecar**)
- **Hands-Free Cook Mode** with automatic per-step countdown timers
- **Local-First SQLite DB (v3)** (`pantry_items`, `saved_recipes`, `user_preferences`, `users`, `cms_banners`, `email_templates`, `grocery_items`)
- **Auth & Web Admin CMS Portal** (`/login`, `/register`, `/forgot-password`, **Login with Google**, and `/admin`)

---

## 2. Future Updates by Domain

### A. Cloud Backend & Multi-Device Sync (Sprint 2)
| ID | Update | Technical Approach | Priority |
| :--- | :--- | :--- | :--- |
| **FU-01** | **Cloud Database & Sync** | Connect **Supabase** (PostgreSQL + Row-Level Security) or FastAPI/ASP.NET Core using the relational ERD in [`docs/architecture/DATABASE_ERD.md`](../architecture/DATABASE_ERD.md). Sync local SQLite changes when online. | High |
| **FU-02** | **Server-Verified Auth & Password Hashing** | Move password hashing to `Argon2id`/`bcrypt` on the backend with short-lived JWT access tokens + `HttpOnly` refresh cookies. | High |
| **FU-03** | **Real Transactional Emails** | Wire `email_templates` (`welcome`, `password-reset`, weekly digest) to **Resend** or **SendGrid** via `EXPO_PUBLIC_API_BASE_URL`. | High |
| **FU-04** | **Cloud Media Storage** | Upload CMS banner images and recipe cover photos to **Supabase Storage** / S3 with CDN caching instead of external image URLs. | Medium |

### B. Admin Portal & Business Intelligence (Sprint 2–3)
| ID | Update | Technical Approach | Priority |
| :--- | :--- | :--- | :--- |
| **FU-05** | **Admin Analytics & AI Cost Dashboard** | Add `/admin` charts for daily Gemini API calls, token/cost estimates, most-searched ingredients, and top-saved recipes. | High |
| **FU-06** | **Audit Logs & Content Moderation** | Record admin role changes, CMS edits, and recipe publish/delete events with timestamps and actor IDs. | Medium |

### C. Mobile UX & Kitchen Intelligence (Sprint 3)
| ID | Update | Technical Approach | Priority |
| :--- | :--- | :--- | :--- |
| **FU-07** | **Haptics & Micro-Animations** | Add `expo-haptics` tactile feedback on chip toggles, timer completion, and Save actions, plus `react-native-reanimated` transitions. | Medium |
| **FU-08** | **Barcode & Receipt Pantry Scanner** | Use `expo-camera` + OpenFoodFacts / Gemini Vision to scan groceries directly into `pantry_items`. | Medium |
| **FU-09** | **Weekly Meal Planner & Expiry Alerts** | Calendar view (`MEAL_PLANS`) + local push notifications (`expo-notifications`) before pantry items expire. | Low |
| **FU-10** | **Voice-Controlled Cook Mode** | Hands-free voice commands (*"Next step"*, *"Start timer"*) for messy-hands cooking. | Low |

### D. Deployment & Store Release (Sprint 2–4)
| ID | Update | Technical Approach | Priority |
| :--- | :--- | :--- | :--- |
| **FU-11** | **Live Web + Admin URL (`EAS Hosting`)** | Export web bundle (`npx expo export --platform web`) and deploy to HTTPS via `eas deploy`. | High |
| **FU-12** | **iOS App Store & Google Play Release** | Follow [`docs/release/APP_STORE_PLAY_STORE_CHECKLIST.md`](../release/APP_STORE_PLAY_STORE_CHECKLIST.md) with `eas build --platform all --profile production` and `eas submit`. | High |
