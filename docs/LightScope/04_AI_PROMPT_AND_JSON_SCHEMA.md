# CookSmart — AI Prompt & JSON Schema Spec

To guarantee the React Native UI never crashes on unexpected LLM text, CookSmart enforces **Gemini Structured JSON Output** (`responseMimeType: "application/json"` + `responseSchema`) paired with `parseRecipeResponse()` validation in [`src/services/gemini-recipe-service.ts`](../../cooksmart-app/src/services/gemini-recipe-service.ts).

## Prompt Template

```text
Create one unique, appetizing home-cooked recipe using primarily these ingredients: {ingredients}.
Dietary preference: {dietaryPreference}.
You may assume basic pantry staples (salt, pepper, water, cooking oil).
Return ONLY valid JSON matching the requested schema.
```

## Enforced JSON Output Schema

```json
{
  "type": "OBJECT",
  "required": ["name", "ingredients", "steps", "cookingTimeMinutes", "servings", "difficulty"],
  "properties": {
    "name": { "type": "STRING" },
    "cookingTimeMinutes": { "type": "INTEGER" },
    "servings": { "type": "INTEGER" },
    "difficulty": { "type": "STRING", "enum": ["Easy", "Medium", "Hard"] },
    "ingredients": {
      "type": "ARRAY",
      "items": {
        "type": "OBJECT",
        "required": ["item", "quantity"],
        "properties": {
          "item": { "type": "STRING" },
          "quantity": { "type": "STRING" }
        }
      }
    },
    "steps": {
      "type": "ARRAY",
      "items": { "type": "STRING" }
    }
  }
}
```

## Client-Side Safety Rules
- Strip accidental markdown fences (` ```json `) before `JSON.parse`.
- Validate `name`, non-empty `ingredients[]`, non-empty `steps[]`, positive `cookingTimeMinutes`, and positive `servings`.
- On any parse failure, throw `GeminiRecipeError('MALFORMED_RESPONSE', ..., true)` so the UI shows a friendly **Retry** button.
