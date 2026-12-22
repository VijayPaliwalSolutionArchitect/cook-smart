# CookSmart — Lightweight Local-First Architecture

## Data Flow

```mermaid
flowchart LR
    DB["Pantry & Saved Recipes (Expo SQLite)"] --> Builder["Prompt Builder + Dietary Filters"]
    Builder --> LLM["Gemini API (Structured JSON Output)"]
    LLM --> Parser["parseRecipeResponse() Validator"]
    Parser --> UI["Recipe Result Screen"]
    UI -- "Tap Save Recipe" --> DB
```

## Why Local-First Fits CookSmart
- **Zero Backend Cost:** No server, no database hosting bill, and no auth friction for first-time users.
- **Instant Offline Cooking:** Saved recipes and pantry lists load directly from on-device SQLite in milliseconds.
- **Single Network Dependency:** Internet is only required during the 2–4 second Gemini AI generation call.
