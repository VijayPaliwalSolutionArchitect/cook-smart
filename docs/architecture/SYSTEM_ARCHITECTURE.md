# CookSmart — System Architecture

## High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["React Native + Expo Router Client (iOS / Android / Web)"]
        UI["4 Screens: Home | Ingredients | Recipe Result | Saved"]
        Store["RecipeStore / State & Prompt Builder"]
        LocalDB["Local Storage: Expo SQLite + MMKV/AsyncStorage"]
        UI <--> Store
        Store <--> LocalDB
    end

    subgraph External["External AI & Optional Cloud Services"]
        Gemini["Google Gemini API (gemini-2.5-flash JSON Mode)"]
        CloudOpt["Optional Phase 2: Backend / Supabase (Auth, Cloud Sync, Storage)"]
        NutritionOpt["Optional Phase 2: Nutrition / Barcode API"]
    end

    Store -- "HTTPS POST + x-goog-api-key (env)" --> Gemini
    Gemini -- "Structured JSON Recipe" --> Store
    Client -. "Phase 2 Optional Sync" .-> CloudOpt
    Client -. "Phase 2 Barcode Lookup" .-> NutritionOpt
```

## Architectural Principles
1. **Local-First by Default:** Pantry items, user preferences, and saved recipes live on-device (`Expo SQLite` + `MMKV`/`AsyncStorage`), keeping the app instant, offline-capable, and free to host.
2. **Zero Hardcoded Secrets:** API keys are injected at build/runtime via `EXPO_PUBLIC_GEMINI_API_KEY` (`.env`, gitignored) or a thin backend proxy in Phase 2.
3. **Strict Schema Boundary:** Every LLM response passes through `parseRecipeResponse()` before touching UI state, guaranteeing the mobile app never crashes on malformed JSON.
