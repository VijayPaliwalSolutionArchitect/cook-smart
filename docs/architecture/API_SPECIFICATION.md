# CookSmart — API Specification (OpenAPI 3.0)

This contract documents both the direct **Gemini AI** integration used in MVP (`src/services/gemini-recipe-service.ts`) and the optional **Backend Proxy** endpoint for Phase 2 multi-device sync.

```yaml
openapi: 3.0.3
info:
  title: CookSmart Recipe API
  version: 1.0.0
  description: Typed contract for AI recipe generation from pantry ingredients.
servers:
  - url: https://generativelanguage.googleapis.com/v1beta
    description: Direct Gemini API (MVP)
  - url: https://api.cooksmart.example.com/v1
    description: Optional Backend Proxy (Phase 2)
paths:
  /models/gemini-2.5-flash:generateContent:
    post:
      summary: Generate one unique recipe from ingredients
      security:
        - GeminiApiKey: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [contents, generationConfig]
              properties:
                contents:
                  type: array
                  items:
                    type: object
                generationConfig:
                  type: object
                  properties:
                    temperature:
                      type: number
                      example: 0.8
                    responseMimeType:
                      type: string
                      example: application/json
      responses:
        "200":
          description: Structured JSON recipe returned in candidates[0].content.parts[0].text
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/RecipeResponse"
        "400":
          description: Invalid request or empty ingredient list (EMPTY_INPUT)
        "429":
          description: Rate limit exceeded (RATE_LIMIT - retryable)
        "500":
          description: Upstream Gemini server error (SERVER_ERROR - retryable)
components:
  securitySchemes:
    GeminiApiKey:
      type: apiKey
      in: header
      name: x-goog-api-key
  schemas:
    RecipeIngredient:
      type: object
      required: [item, quantity]
      properties:
        item:
          type: string
          example: Cherry Tomatoes
        quantity:
          type: string
          example: 1 cup
    RecipeResponse:
      type: object
      required: [name, ingredients, steps, cookingTimeMinutes, servings, difficulty]
      properties:
        name:
          type: string
          example: Garlic Herb Skillet Chicken & Cherry Tomatoes
        cookingTimeMinutes:
          type: integer
          example: 25
        servings:
          type: integer
          example: 2
        difficulty:
          type: string
          enum: [Easy, Medium, Hard]
        ingredients:
          type: array
          items:
            $ref: "#/components/schemas/RecipeIngredient"
        steps:
          type: array
          items:
            type: string
```
