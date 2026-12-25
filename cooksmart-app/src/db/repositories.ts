/**
 * Parameterized SQLite Repositories for CookSmart.
 *
 * Security & Reliability:
 * - Every query uses `?` positional placeholders (never string interpolation).
 * - JSON columns (`ingredients_json`, `instructions_json`) are parsed safely with fallbacks.
 */

import { getDatabase } from '@/db/database';
import { RecipeIngredient, RecipeResponse } from '@/types/recipe';

export interface PantryItemRecord {
  id: number;
  name: string;
  category: string;
  quantity: string;
  expiry_date: string | null;
  created_at: string;
}

export interface UserRecord {
  id: string;
  email: string;
  display_name: string;
  role: 'user' | 'admin';
  auth_provider: 'password' | 'google';
  password_hash: string;
  password_salt: string;
  is_active: number;
  created_at: string;
}

export interface CmsBannerRecord {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  cta_label: string;
  target_route: string;
  is_active: number;
  sort_order: number;
  updated_at: string;
}

export interface EmailTemplateRecord {
  id: string;
  slug: string;
  subject: string;
  body_markdown: string;
  updated_at: string;
}

export interface GroceryItemRecord {
  id: number;
  item: string;
  quantity: string;
  checked: number;
  created_at: string;
}

interface SavedRecipeRow {
  id: string;
  title: string;
  prep_time: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  image_uri: string;
  ingredients_json: string;
  instructions_json: string;
  is_featured: number;
  is_favorite: number;
}

function safeJsonArray<T>(raw: string, fallback: T[]): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function mapRowToRecipe(row: SavedRecipeRow): RecipeResponse {
  return {
    id: row.id,
    name: row.title,
    cookingTimeMinutes: row.prep_time,
    servings: row.servings,
    difficulty: row.difficulty,
    category: row.category,
    imageUri: row.image_uri || undefined,
    ingredients: safeJsonArray<RecipeIngredient>(row.ingredients_json, []),
    steps: safeJsonArray<string>(row.instructions_json, []),
  };
}

export const recipeRepo = {
  async listSaved(): Promise<RecipeResponse[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<SavedRecipeRow>(
      'SELECT * FROM saved_recipes WHERE is_favorite = 1 ORDER BY created_at DESC;',
    );
    return rows.map(mapRowToRecipe);
  },

  async listAll(): Promise<RecipeResponse[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<SavedRecipeRow>(
      'SELECT * FROM saved_recipes ORDER BY created_at DESC;',
    );
    return rows.map(mapRowToRecipe);
  },

  async upsert(recipe: RecipeResponse, isFavorite: boolean = true): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO saved_recipes
        (id, title, prep_time, servings, difficulty, category, image_uri, ingredients_json, instructions_json, is_favorite)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         prep_time = excluded.prep_time,
         servings = excluded.servings,
         difficulty = excluded.difficulty,
         category = excluded.category,
         image_uri = excluded.image_uri,
         ingredients_json = excluded.ingredients_json,
         instructions_json = excluded.instructions_json,
         is_favorite = excluded.is_favorite;`,
      [
        recipe.id,
        recipe.name,
        recipe.cookingTimeMinutes,
        recipe.servings,
        recipe.difficulty,
        recipe.category ?? 'Dinner',
        recipe.imageUri ?? '',
        JSON.stringify(recipe.ingredients),
        JSON.stringify(recipe.steps),
        isFavorite ? 1 : 0,
      ],
    );
  },

  async remove(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM saved_recipes WHERE id = ?;', [id]);
  },
};

export const pantryRepo = {
  async list(): Promise<PantryItemRecord[]> {
    const db = await getDatabase();
    return db.getAllAsync<PantryItemRecord>(
      'SELECT * FROM pantry_items ORDER BY created_at DESC;',
    );
  },

  async add(name: string, category: string = 'General', quantity: string = ''): Promise<void> {
    const clean = name.trim();
    if (!clean) return;
    const db = await getDatabase();
    await db.runAsync(
      'INSERT OR IGNORE INTO pantry_items (name, category, quantity) VALUES (?, ?, ?);',
      [clean, category, quantity],
    );
  },

  async removeByName(name: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM pantry_items WHERE name = ? COLLATE NOCASE;', [name.trim()]);
  },
};

export const prefsRepo = {
  async get(key: string): Promise<string | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM user_preferences WHERE key = ?;',
      [key],
    );
    return row?.value ?? null;
  },

  async set(key: string, value: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO user_preferences (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value;`,
      [key, value],
    );
  },
};

export const userRepo = {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const db = await getDatabase();
    return db.getFirstAsync<UserRecord>(
      'SELECT * FROM users WHERE email = ? COLLATE NOCASE;',
      [email.trim()],
    );
  },

  async listAll(): Promise<UserRecord[]> {
    const db = await getDatabase();
    return db.getAllAsync<UserRecord>('SELECT * FROM users ORDER BY created_at DESC;');
  },

  async create(user: Omit<UserRecord, 'created_at' | 'is_active'>): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO users (id, email, display_name, role, auth_provider, password_hash, password_salt, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1);`,
      [
        user.id,
        user.email.trim().toLowerCase(),
        user.display_name.trim(),
        user.role,
        user.auth_provider,
        user.password_hash,
        user.password_salt,
      ],
    );
  },

  async updatePassword(email: string, passwordHash: string, passwordSalt: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE users SET password_hash = ?, password_salt = ? WHERE email = ? COLLATE NOCASE;',
      [passwordHash, passwordSalt, email.trim()],
    );
  },

  async updateRole(id: string, role: 'user' | 'admin'): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('UPDATE users SET role = ? WHERE id = ?;', [role, id]);
  },

  async toggleActive(id: string, isActive: boolean): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('UPDATE users SET is_active = ? WHERE id = ?;', [isActive ? 1 : 0, id]);
  },
};

export const cmsRepo = {
  async listBanners(): Promise<CmsBannerRecord[]> {
    const db = await getDatabase();
    return db.getAllAsync<CmsBannerRecord>(
      'SELECT * FROM cms_banners ORDER BY sort_order ASC, updated_at DESC;',
    );
  },

  async upsertBanner(banner: Omit<CmsBannerRecord, 'updated_at'>): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO cms_banners (id, title, subtitle, image_url, cta_label, target_route, is_active, sort_order, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         subtitle = excluded.subtitle,
         image_url = excluded.image_url,
         cta_label = excluded.cta_label,
         target_route = excluded.target_route,
         is_active = excluded.is_active,
         sort_order = excluded.sort_order,
         updated_at = datetime('now');`,
      [
        banner.id,
        banner.title,
        banner.subtitle,
        banner.image_url,
        banner.cta_label,
        banner.target_route,
        banner.is_active,
        banner.sort_order,
      ],
    );
  },
};

export const emailRepo = {
  async listTemplates(): Promise<EmailTemplateRecord[]> {
    const db = await getDatabase();
    return db.getAllAsync<EmailTemplateRecord>(
      'SELECT * FROM email_templates ORDER BY slug ASC;',
    );
  },

  async updateTemplate(id: string, subject: string, bodyMarkdown: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE email_templates SET subject = ?, body_markdown = ?, updated_at = datetime('now') WHERE id = ?;`,
      [subject, bodyMarkdown, id],
    );
  },
};

export const groceryRepo = {
  async list(): Promise<GroceryItemRecord[]> {
    const db = await getDatabase();
    return db.getAllAsync<GroceryItemRecord>(
      'SELECT * FROM grocery_items ORDER BY checked ASC, created_at DESC;',
    );
  },

  async addMany(items: Array<{ item: string; quantity: string }>): Promise<void> {
    const db = await getDatabase();
    for (const entry of items) {
      const clean = entry.item.trim();
      if (!clean) continue;
      await db.runAsync(
        `INSERT INTO grocery_items (item, quantity, checked)
         VALUES (?, ?, 0)
         ON CONFLICT(item) DO UPDATE SET quantity = excluded.quantity, checked = 0;`,
        [clean, entry.quantity.trim()],
      );
    }
  },

  async toggleChecked(id: number, checked: boolean): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('UPDATE grocery_items SET checked = ? WHERE id = ?;', [
      checked ? 1 : 0,
      id,
    ]);
  },

  async clearChecked(): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM grocery_items WHERE checked = 1;');
  },
};
