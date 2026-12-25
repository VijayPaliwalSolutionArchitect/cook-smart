import {
  GeminiRecipeError,
  GenerateRecipeRequest,
  RecipeIngredient,
  RecipeNutrition,
  RecipeResponse,
  SidecarRequest,
  SidecarResponse,
} from '@/types/recipe';

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const DEFAULT_TIMEOUT_MS = 20_000;

function getGeminiApiKey(): string {
  const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim();
  if (!key) {
    throw new GeminiRecipeError(
      'MISSING_API_KEY',
      'Missing EXPO_PUBLIC_GEMINI_API_KEY. Add it to cooksmart-app/.env (see .env.example) and restart Expo.',
      false,
    );
  }
  return key;
}

export function parseRecipeResponse(rawText: string): RecipeResponse {
  if (!rawText || typeof rawText !== 'string') {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'Gemini returned an empty response. Tap Retry to try again.',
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
      'Could not parse recipe JSON from Gemini. Tap Retry.',
      true,
    );
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'Unexpected recipe format returned.',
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
      'The generated recipe was incomplete. Tap Retry for a fresh recipe.',
      true,
    );
  }

  const difficultyRaw = typeof obj.difficulty === 'string' ? obj.difficulty : 'Easy';
  const difficulty: RecipeResponse['difficulty'] =
    difficultyRaw === 'Medium' || difficultyRaw === 'Hard' ? difficultyRaw : 'Easy';

  let nutrition: RecipeNutrition | undefined;
  if (obj.nutrition && typeof obj.nutrition === 'object') {
    const n = obj.nutrition as Record<string, unknown>;
    const calories = Number(n.calories);
    const proteinGrams = Number(n.proteinGrams);
    const carbsGrams = Number(n.carbsGrams);
    const fatGrams = Number(n.fatGrams);
    if (
      Number.isFinite(calories) &&
      calories > 0 &&
      Number.isFinite(proteinGrams) &&
      proteinGrams >= 0 &&
      Number.isFinite(carbsGrams) &&
      carbsGrams >= 0 &&
      Number.isFinite(fatGrams) &&
      fatGrams >= 0
    ) {
      nutrition = {
        calories: Math.round(calories),
        proteinGrams: Math.round(proteinGrams),
        carbsGrams: Math.round(carbsGrams),
        fatGrams: Math.round(fatGrams),
      };
    }
  }

  return {
    id: `ai-${Date.now()}`,
    name,
    ingredients,
    steps,
    cookingTimeMinutes: Math.round(cookingTimeMinutes),
    servings: Math.round(servings),
    difficulty,
    nutrition,
  };
}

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
              steps: { type: 'ARRAY', items: { type: 'STRING' } },
              nutrition: {
                type: 'OBJECT',
                required: ['calories', 'proteinGrams', 'carbsGrams', 'fatGrams'],
                properties: {
                  calories: { type: 'INTEGER' },
                  proteinGrams: { type: 'INTEGER' },
                  carbsGrams: { type: 'INTEGER' },
                  fatGrams: { type: 'INTEGER' },
                },
              },
            },
          },
        },
      }),
    });

    if (response.status === 429) {
      throw new GeminiRecipeError(
        'RATE_LIMIT',
        'Rate limit reached (429). Please wait a moment and tap Retry.',
        true,
        429,
      );
    }

    if (response.status >= 500) {
      throw new GeminiRecipeError(
        'SERVER_ERROR',
        `Gemini service is temporarily unavailable (${response.status}). Please tap Retry.`,
        true,
        response.status,
      );
    }

    if (!response.ok) {
      throw new GeminiRecipeError(
        'NETWORK_ERROR',
        `Request failed (${response.status}). Check your API key and tap Retry.`,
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
      'Could not reach Gemini API. Check your internet connection and tap Retry.',
      true,
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Safely parses the AI Cooking Sidecar JSON response.
 * Validates `answer` and optionally validates `updatedRecipe` if provided.
 */
export function parseSidecarResponse(
  rawText: string,
  baseRecipe: RecipeResponse,
): SidecarResponse {
  if (!rawText || typeof rawText !== 'string') {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'Chef AI returned an empty response. Tap Retry.',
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
      'Could not parse Chef AI response. Tap Retry.',
      true,
    );
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new GeminiRecipeError('MALFORMED_RESPONSE', 'Unexpected Chef AI response.', true);
  }

  const obj = parsed as Record<string, unknown>;
  const answer = typeof obj.answer === 'string' ? obj.answer.trim() : '';
  if (!answer) {
    throw new GeminiRecipeError(
      'MALFORMED_RESPONSE',
      'Chef AI did not include an answer. Tap Retry.',
      true,
    );
  }

  let updatedRecipe: RecipeResponse | undefined;
  if (obj.updatedRecipe && typeof obj.updatedRecipe === 'object') {
    try {
      const candidate = parseRecipeResponse(JSON.stringify(obj.updatedRecipe));
      updatedRecipe = {
        ...candidate,
        id: baseRecipe.id,
        category: baseRecipe.category,
        imageUri: baseRecipe.imageUri,
      };
    } catch {
      // If optional updatedRecipe is partial/invalid, still return the valid text answer
      updatedRecipe = undefined;
    }
  }

  return { answer, updatedRecipe };
}

/**
 * Interactive AI Cooking Sidecar ("Ask Chef AI"):
 * Answers ingredient-swap, serving-scale, or dietary adaptation questions
 * in the context of the currently open recipe.
 */
export async function askCookingSidecar(
  request: SidecarRequest,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<SidecarResponse> {
  const cleanQuestion = request.question.trim();
  if (!cleanQuestion) {
    throw new GeminiRecipeError(
      'EMPTY_INPUT',
      'Ask a question (e.g., "Swap chicken for tofu" or "Scale to 4 servings").',
      false,
    );
  }

  const apiKey = getGeminiApiKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const prompt = [
    'You are Chef AI, a concise, helpful culinary sidecar inside the CookSmart app.',
    `Current Recipe: ${JSON.stringify({
      name: request.recipe.name,
      cookingTimeMinutes: request.recipe.cookingTimeMinutes,
      servings: request.recipe.servings,
      difficulty: request.recipe.difficulty,
      ingredients: request.recipe.ingredients,
      steps: request.recipe.steps,
    })}`,
    `User Question: "${cleanQuestion}"`,
    'Answer clearly in 1-3 sentences. If the user asks to swap an ingredient, scale servings, or adapt diet, also return the full modified recipe in `updatedRecipe`. Otherwise omit `updatedRecipe`.',
  ].join('\n');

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
          temperature: 0.6,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            required: ['answer'],
            properties: {
              answer: { type: 'STRING' },
              updatedRecipe: {
                type: 'OBJECT',
                required: [
                  'name',
                  'ingredients',
                  'steps',
                  'cookingTimeMinutes',
                  'servings',
                  'difficulty',
                ],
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
                  steps: { type: 'ARRAY', items: { type: 'STRING' } },
                },
              },
            },
          },
        },
      }),
    });

    if (response.status === 429) {
      throw new GeminiRecipeError(
        'RATE_LIMIT',
        'Chef AI is busy right now (429). Please wait a moment and tap Retry.',
        true,
        429,
      );
    }
    if (response.status >= 500) {
      throw new GeminiRecipeError(
        'SERVER_ERROR',
        `Chef AI is temporarily unavailable (${response.status}). Please tap Retry.`,
        true,
        response.status,
      );
    }
    if (!response.ok) {
      throw new GeminiRecipeError(
        'NETWORK_ERROR',
        `Chef AI request failed (${response.status}). Check your API key and retry.`,
        true,
        response.status,
      );
    }

    const json = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    return parseSidecarResponse(rawText, request.recipe);
  } catch (err) {
    if (err instanceof GeminiRecipeError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new GeminiRecipeError(
        'TIMEOUT',
        'Chef AI timed out. Check your connection and tap Retry.',
        true,
      );
    }
    throw new GeminiRecipeError(
      'NETWORK_ERROR',
      'Could not reach Chef AI. Check your internet connection and tap Retry.',
      true,
    );
  } finally {
    clearTimeout(timer);
  }
}
