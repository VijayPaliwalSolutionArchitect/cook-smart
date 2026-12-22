# CookSmart Sprint 1 — Interactive AI Cooking Sidecar & Hands-Free Cook Mode

## Overview
Sprint 1 delivers the first two high-impact client-demo enhancements from [`CLIENT_DEMO_ENHANCEMENTS.md`](./CLIENT_DEMO_ENHANCEMENTS.md):
1. **Interactive AI Cooking Sidecar ("Ask Chef AI")**
2. **Hands-Free Cook Mode + Per-Step Countdown Timers**

---

## 1. Interactive AI Cooking Sidecar ("Ask Chef AI")

### Files
- [`cooksmart-app/src/types/recipe.ts`](../cooksmart-app/src/types/recipe.ts) — `SidecarRequest`, `SidecarResponse`
- [`cooksmart-app/src/services/gemini-recipe-service.ts`](../cooksmart-app/src/services/gemini-recipe-service.ts) — `askCookingSidecar()`, `parseSidecarResponse()`
- [`cooksmart-app/src/components/ai-cooking-sidecar.tsx`](../cooksmart-app/src/components/ai-cooking-sidecar.tsx) — `AiCookingSidecar` modal sheet
- [`cooksmart-app/src/app/(tabs)/recipe.tsx`](../cooksmart-app/src/app/(tabs)/recipe.tsx) — **"Ask Chef AI"** button & recipe-update handler

### How It Works
1. From **Recipe Result**, tapping **Ask Chef AI** opens `AiCookingSidecar` with quick-action chips (`Scale to 4 servings`, `Make it vegetarian`, `Swap missing herb`, `Air fryer adaptation`) and a free-text question box.
2. `askCookingSidecar()` sends the active recipe + question to `gemini-2.5-flash` with `responseMimeType: "application/json"` and a `20s` `AbortController` timeout.
3. `parseSidecarResponse()` validates the `answer` text and, when the user requested a swap/scaling/adaptation, safely validates the optional `updatedRecipe` object.
4. If `updatedRecipe` is returned, the user sees an **"Apply ..."** button that updates the active Recipe Result screen in one tap.

---

## 2. Hands-Free Cook Mode + Step Timers

### Files
- [`cooksmart-app/src/utils/step-timer.ts`](../cooksmart-app/src/utils/step-timer.ts) — `extractDurationSeconds()`, `formatCountdown()`
- [`cooksmart-app/src/app/cook-mode.tsx`](../cooksmart-app/src/app/cook-mode.tsx) — Full-screen Cook Mode route (`/cook-mode`)
- [`cooksmart-app/src/app/_layout.tsx`](../cooksmart-app/src/app/_layout.tsx) — Registers `cook-mode` in the root `Stack`
- [`cooksmart-app/src/utils/step-timer.test.mjs`](../cooksmart-app/src/utils/step-timer.test.mjs) — Automated unit tests

### How It Works
1. From **Recipe Result**, tapping **Start Cook Mode** pushes `/cook-mode` (full-screen, hiding the bottom tab bar).
2. Each step displays a progress bar (`Step X of N`), large `22px` high-contrast instruction text, and an automatic countdown timer extracted via `extractDurationSeconds()` (e.g., `"5-6 minutes"` → `06:00`, `"30 seconds"` → `00:30`; falls back to `05:00` if no duration is mentioned).
3. Includes `Start Timer` / `Pause` / `Restart`, `Reset`, `+1m`, and large `52px` **Previous** / **Next Step** buttons.

---

## 3. Verification Performed
- Ran `node --test cooksmart-app/src/utils/step-timer.test.mjs` — **all 4 test suites passed** covering range durations, single units, empty/no-duration fallback, and `MM:SS` / `H:MM:SS` formatting.
