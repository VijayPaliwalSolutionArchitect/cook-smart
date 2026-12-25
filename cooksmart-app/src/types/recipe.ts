export interface GenerateRecipeRequest {
  ingredients: string[];
  dietaryPreference?: string;
}

export interface SidecarRequest {
  recipe: RecipeResponse;
  question: string;
}

export interface SidecarResponse {
  /** Conversational culinary guidance from Chef AI. */
  answer: string;
  /** Optional modified recipe (e.g., scaled servings or swapped ingredient) the user can apply. */
  updatedRecipe?: RecipeResponse;
}

export interface RecipeIngredient {
  item: string;
  quantity: string;
}

export interface RecipeNutrition {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

export interface RecipeResponse {
  id: string;
  name: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  cookingTimeMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  nutrition?: RecipeNutrition;
  category?: string;
  imageUri?: string;
}

export type GeminiRecipeErrorCode =
  | 'EMPTY_INPUT'
  | 'MISSING_API_KEY'
  | 'TIMEOUT'
  | 'RATE_LIMIT'
  | 'SERVER_ERROR'
  | 'MALFORMED_RESPONSE'
  | 'NETWORK_ERROR';

export class GeminiRecipeError extends Error {
  public readonly code: GeminiRecipeErrorCode;
  public readonly retryable: boolean;
  public readonly status?: number;

  constructor(
    code: GeminiRecipeErrorCode,
    message: string,
    retryable: boolean,
    status?: number,
  ) {
    super(message);
    this.name = 'GeminiRecipeError';
    this.code = code;
    this.retryable = retryable;
    this.status = status;
  }
}
