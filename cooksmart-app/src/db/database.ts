/**
 * CookSmart Local-First SQLite Database Manager (`expo-sqlite`).
 *
 * Architectural Notes (`database-schema-validator`):
 * - Uses explicit PRIMARY KEYs, NOT NULL defaults, CHECK constraints, and UNIQUE indexes.
 * - Uses versioned migrations via `PRAGMA user_version` so schema upgrades never wipe data.
 * - All queries in `repositories.ts` use parameterized `?` bindings (zero SQL injection risk).
 */

import * as SQLite from 'expo-sqlite';

const DB_NAME = 'cooksmart.db';
const TARGET_SCHEMA_VERSION = 3;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initialized = false;

/**
 * Returns a singleton SQLite database connection and ensures migrations + seed data have run.
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME);
  }
  const db = await dbPromise;
  if (!initialized) {
    await runMigrations(db);
    initialized = true;
  }
  return db;
}

/**
 * Safe, idempotent versioned migrations using SQLite's built-in `PRAGMA user_version`.
 */
async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion < 1) {
    await db.execAsync(`
      -- 1. Pantry items currently stocked by the user
      CREATE TABLE IF NOT EXISTS pantry_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE COLLATE NOCASE,
        category TEXT NOT NULL DEFAULT 'General',
        quantity TEXT NOT NULL DEFAULT '',
        expiry_date TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- 2. Saved & AI-generated recipes for offline cooking mode
      CREATE TABLE IF NOT EXISTS saved_recipes (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        prep_time INTEGER NOT NULL CHECK (prep_time > 0),
        servings INTEGER NOT NULL DEFAULT 2 CHECK (servings > 0),
        difficulty TEXT NOT NULL DEFAULT 'Easy' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
        category TEXT NOT NULL DEFAULT 'Dinner',
        image_uri TEXT NOT NULL DEFAULT '',
        ingredients_json TEXT NOT NULL,
        instructions_json TEXT NOT NULL,
        is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
        is_favorite INTEGER NOT NULL DEFAULT 1 CHECK (is_favorite IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- 3. Lightweight key-value preferences (diet, spice_level, theme)
      CREATE TABLE IF NOT EXISTS user_preferences (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_saved_recipes_favorite
        ON saved_recipes (is_favorite, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_saved_recipes_category
        ON saved_recipes (category);
    `);
  }

  if (currentVersion < 2) {
    await db.execAsync(`
      -- 4. Users & RBAC roles (local auth cache; production should pair with server/Supabase Auth)
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY NOT NULL,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        display_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
        auth_provider TEXT NOT NULL DEFAULT 'password' CHECK (auth_provider IN ('password', 'google')),
        password_hash TEXT NOT NULL DEFAULT '',
        password_salt TEXT NOT NULL DEFAULT '',
        is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- 5. CMS Banners & Featured Media managed from the Admin Web Portal
      CREATE TABLE IF NOT EXISTS cms_banners (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL,
        cta_label TEXT NOT NULL DEFAULT 'Start Cooking',
        target_route TEXT NOT NULL DEFAULT '/(tabs)/ingredients',
        is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- 6. Transactional Email Templates managed by Admins
      CREATE TABLE IF NOT EXISTS email_templates (
        id TEXT PRIMARY KEY NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        subject TEXT NOT NULL,
        body_markdown TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
      CREATE INDEX IF NOT EXISTS idx_cms_banners_active ON cms_banners (is_active, sort_order);
    `);
  }

  if (currentVersion < 3) {
    await db.execAsync(`
      -- 7. Smart Grocery List items (missing ingredients from recipes)
      CREATE TABLE IF NOT EXISTS grocery_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item TEXT NOT NULL UNIQUE COLLATE NOCASE,
        quantity TEXT NOT NULL DEFAULT '',
        checked INTEGER NOT NULL DEFAULT 0 CHECK (checked IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_grocery_checked
        ON grocery_items (checked, created_at DESC);
    `);
  }

  if (currentVersion < TARGET_SCHEMA_VERSION) {
    await db.execAsync(`PRAGMA user_version = ${TARGET_SCHEMA_VERSION};`);
  }

  await seedInitialData(db);
}

/**
 * Seeds default recipes, CMS hero banner, and email templates on first launch only.
 */
async function seedInitialData(db: SQLite.SQLiteDatabase): Promise<void> {
  const recipeCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM saved_recipes;',
  );

  if ((recipeCount?.count ?? 0) === 0) {
    const defaultRecipes = [
      {
        id: 'skillet-chicken',
        title: 'Garlic Herb Skillet Chicken & Cherry Tomatoes',
        prep_time: 25,
        servings: 2,
        difficulty: 'Easy',
        category: 'Dinner',
        image_uri:
          'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80',
        ingredients_json: JSON.stringify([
          { item: 'Chicken Breasts', quantity: '2' },
          { item: 'Cherry Tomatoes', quantity: '1 cup' },
          { item: 'Olive Oil', quantity: '2 tbsp' },
          { item: 'Garlic', quantity: '3 cloves' },
          { item: 'Fresh Basil', quantity: '1/4 cup' },
        ]),
        instructions_json: JSON.stringify([
          'Pat the chicken breasts dry and season both sides with salt and cracked black pepper.',
          'Warm olive oil in a large skillet over medium-high heat and sear chicken 5–6 minutes per side.',
          'Reduce heat to medium, add cherry tomatoes and minced garlic, and cook 4 minutes until blistered.',
          'Return chicken to the skillet, spoon pan sauce over the top, scatter fresh basil, and serve.',
        ]),
        is_featured: 1,
      },
      {
        id: 'miso-salmon',
        title: 'Miso Glazed Salmon Bowl',
        prep_time: 20,
        servings: 2,
        difficulty: 'Easy',
        category: 'Dinner',
        image_uri:
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
        ingredients_json: JSON.stringify([
          { item: 'Salmon Fillets', quantity: '2' },
          { item: 'White Miso Paste', quantity: '2 tbsp' },
          { item: 'Steamed Jasmine Rice', quantity: '2 cups' },
          { item: 'Avocado', quantity: '1' },
        ]),
        instructions_json: JSON.stringify([
          'Whisk miso paste with 1 tbsp warm water and brush generously over salmon fillets.',
          'Broil or pan-sear salmon for 8–10 minutes until caramelized and flaky.',
          'Serve over warm steamed rice topped with sliced avocado and sesame seeds.',
        ]),
        is_featured: 1,
      },
      {
        id: 'thai-curry',
        title: 'Creamy Vegan Thai Green Curry',
        prep_time: 25,
        servings: 3,
        difficulty: 'Easy',
        category: 'Vegan',
        image_uri:
          'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=900&q=80',
        ingredients_json: JSON.stringify([
          { item: 'Coconut Milk', quantity: '1 can' },
          { item: 'Green Curry Paste', quantity: '2 tbsp' },
          { item: 'Baby Spinach & Snap Peas', quantity: '2 cups' },
          { item: 'Firm Tofu', quantity: '200 g' },
        ]),
        instructions_json: JSON.stringify([
          'Sauté green curry paste in a splash of coconut milk for 2 minutes until fragrant.',
          'Pour in remaining coconut milk and cubed tofu, simmering for 10 minutes.',
          'Fold in snap peas and spinach for 3 minutes until bright green and tender.',
        ]),
        is_featured: 1,
      },
    ];

    for (const r of defaultRecipes) {
      await db.runAsync(
        `INSERT OR IGNORE INTO saved_recipes
          (id, title, prep_time, servings, difficulty, category, image_uri, ingredients_json, instructions_json, is_featured, is_favorite)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1);`,
        [
          r.id,
          r.title,
          r.prep_time,
          r.servings,
          r.difficulty,
          r.category,
          r.image_uri,
          r.ingredients_json,
          r.instructions_json,
          r.is_featured,
        ],
      );
    }
  }

  const bannerCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM cms_banners;',
  );
  if ((bannerCount?.count ?? 0) === 0) {
    await db.runAsync(
      `INSERT OR IGNORE INTO cms_banners (id, title, subtitle, image_url, cta_label, target_route, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, 1, 1);`,
      [
        'hero-1',
        'Cook with what is already in your kitchen',
        'Turn leftover pantry staples into chef-worthy meals in 20 minutes.',
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
        'Generate AI Recipe',
        '/(tabs)/ingredients',
      ],
    );
  }

  const emailCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM email_templates;',
  );
  if ((emailCount?.count ?? 0) === 0) {
    const templates = [
      {
        id: 'tpl-welcome',
        slug: 'welcome',
        subject: 'Welcome to CookSmart!',
        body: 'Hi {{name}},\n\nWelcome to CookSmart! Add your pantry ingredients and generate your first AI recipe.',
      },
      {
        id: 'tpl-reset',
        slug: 'password-reset',
        subject: 'Reset your CookSmart password',
        body: 'Hi {{name}},\n\nUse verification code {{code}} to reset your CookSmart password. This code expires in 15 minutes.',
      },
    ];
    for (const t of templates) {
      await db.runAsync(
        'INSERT OR IGNORE INTO email_templates (id, slug, subject, body_markdown) VALUES (?, ?, ?, ?);',
        [t.id, t.slug, t.subject, t.body],
      );
    }
  }
}
