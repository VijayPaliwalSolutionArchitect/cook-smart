/**
 * Typed request/response contracts for CookSmart Gemini AI recipe generation.
 */

export interface GenerateRecipeRequest {
  /** Non-empty list of available ingredients entered by the user. */
  ingredients: string[];
  /** Optional dietary or cuisine hint. */
  dietaryPreference?: string;
}

export interface RecipeIngredient {
  item: string;
  quantity: string;
}

export interface RecipeResponse {
  name: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  cookingTimeMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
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
