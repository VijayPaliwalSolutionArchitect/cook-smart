import {
  GeminiRecipeError,
  GenerateRecipeRequest,
  RecipeIngredient,
  RecipeResponse,
} from '../types/recipe';

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const DEFAULT_TIMEOUT_MS = 20_000;

/**
 * Reads the Gemini API key from the Expo / React Native environment.
 * Never hardcode API keys in source files.
 */
function getGeminiApiKey(): string {
  const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim();
  if (!key) {
    throw new GeminiRecipeError(
      'MISSING_API_KEY',
      'Missing EXPO_PUBLIC_GEMINI_API_KEY. Set it in your .env file (see .env.example) and restart Expo.',
      false,
    );
  }
  return key;
}

/**
 * Safely parses and validates the Gemini JSON response into a typed RecipeResponse.
 */
export function parseRecipeResponse(rawText: string): RecipeResponse {
  if (!rawText || typeof rawText !== 'string') {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'Gemini returned an empty response. Please try again.',
      true,
    );
  }

  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'Could not parse recipe JSON from Gemini. Please retry.',
      true,
    );
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'Unexpected recipe payload shape.',
      true,
    );
  }

  const obj = parsed as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim() : '';
  const cookingTimeMinutes = Number(obj.cookingTimeMinutes);
  const servings = Number(obj.servings);

  const rawIngredients = Array.isArray(obj.ingredients) ? obj.ingredients : [];
  const ingredients: RecipeIngredient[] = rawIngredients
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry) => ({
      item: typeof entry.item === 'string' ? entry.item.trim() : '',
      quantity: typeof entry.quantity === 'string' ? entry.quantity.trim() : '',
    }))
    .filter((entry) => entry.item.length > 0 && entry.quantity.length > 0);

  const rawSteps = Array.isArray(obj.steps) ? obj.steps : [];
  const steps: string[] = rawSteps
    .filter((step): step is string => typeof step === 'string' && step.trim().length > 0)
    .map((step) => step.trim());

  if (
    !name ||
    ingredients.length === 0 ||
    steps.length === 0 ||
    !Number.isFinite(cookingTimeMinutes) ||
    cookingTimeMinutes <= 0 ||
    !Number.isFinite(servings) ||
    servings <= 0
  ) {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'The generated recipe was incomplete. Tap Retry to generate a fresh recipe.',
      true,
    );
  }

  const difficultyRaw = typeof obj.difficulty === 'string' ? obj.difficulty : 'Easy';
  const difficulty: RecipeResponse['difficulty'] =
    difficultyRaw === 'Medium' || difficultyRaw === 'Hard' ? difficultyRaw : 'Easy';

  return {
    name,
    ingredients,
    steps,
    cookingTimeMinutes: Math.round(cookingTimeMinutes),
    servings: Math.round(servings),
    difficulty,
  };
}

/**
 * Generates one unique recipe from the provided ingredient list via Gemini.
 */
export async function generateRecipeFromIngredients(
  request: GenerateRecipeRequest,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<RecipeResponse> {
  const cleanedIngredients = request.ingredients
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (cleanedIngredients.length === 0) {
    throw new GeminiRecipeError(
      'EMPTY_INPUT',
      'Please add at least one ingredient before generating a recipe.',
      false,
    );
  }

  const apiKey = getGeminiApiKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const prompt = [
    `Create one unique, appetizing home-cooked recipe using primarily these ingredients: ${cleanedIngredients.join(', ')}.`,
    request.dietaryPreference ? `Dietary preference: ${request.dietaryPreference}.` : '',
    'You may assume basic pantry staples (salt, pepper, water, cooking oil).',
    'Return ONLY valid JSON matching the requested schema.',
  ]
    .filter(Boolean)
    .join(' ');

  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            required: ['name', 'ingredients', 'steps', 'cookingTimeMinutes', 'servings', 'difficulty'],
            properties: {
              name: { type: 'STRING' },
              cookingTimeMinutes: { type: 'INTEGER' },
              servings: { type: 'INTEGER' },
              difficulty: { type: 'STRING', enum: ['Easy', 'Medium', 'Hard'] },
              ingredients: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  required: ['item', 'quantity'],
                  properties: {
                    item: { type: 'STRING' },
                    quantity: { type: 'STRING' },
                  },
                },
              },
              steps: {
                type: 'ARRAY',
                items: { type: 'STRING' },
              },
            },
          },
        },
      }),
    });

    if (response.status === 429) {
      throw new GeminiRecipeError(
        'RATE_LIMIT',
        'Too many requests right now (429). Please wait a moment and retry.',
        true,
        429,
      );
    }

    if (response.status >= 500) {
      throw new GeminiRecipeError(
        'SERVER_ERROR',
        `Gemini service is temporarily unavailable (${response.status}). Please retry.`,
        true,
        response.status,
      );
    }

    if (!response.ok) {
      throw new GeminiRecipeError(
        'NETWORK_ERROR',
        `Request failed with status ${response.status}. Check your API key or network and retry.`,
        true,
        response.status,
      );
    }

    const json = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    return parseRecipeResponse(rawText);
  } catch (err) {
    if (err instanceof GeminiRecipeError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new GeminiRecipeError(
        'TIMEOUT',
        'Recipe generation timed out. Check your connection and tap Retry.',
        true,
      );
    }
    throw new GeminiRecipeError(
      'NETWORK_ERROR',
      'Could not reach Gemini API. Check your internet connection and retry.',
      true,
    );
  } finally {
    clearTimeout(timer);
  }
}
