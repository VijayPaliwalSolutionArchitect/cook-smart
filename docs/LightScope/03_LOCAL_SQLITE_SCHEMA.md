# CookSmart — Local SQLite Schema (3 Tables)

For a lightweight AI recipe app, keeping data on-device makes CookSmart fast, offline-ready, and **$0 to host**.

## Storage Stack
| Storage Type | Recommended Tool | Why It Fits CookSmart |
| :--- | :--- | :--- |
| **Primary Local DB** | **Expo SQLite** (`expo-sqlite`) | Built into Expo, 100% free, zero server maintenance, handles structured pantry items & saved recipes. |
| **Settings & Cache** | **react-native-mmkv** or **AsyncStorage** | Fast key-value storage for dietary restrictions, spice level, and UI preferences. |
| **Optional Free Cloud** | **Supabase** (Free Tier) | Defer until Phase 2 if users ever need multi-device pantry sync or login. |

## SQLite DDL (3 Tables)

```sql
-- 1. Pantry items currently in the user's kitchen
CREATE TABLE IF NOT EXISTS pantry_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT DEFAULT 'General',
  quantity TEXT DEFAULT '',
  expiry_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Saved & AI-generated recipes for offline cooking
CREATE TABLE IF NOT EXISTS saved_recipes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  prep_time INTEGER NOT NULL,
  servings INTEGER NOT NULL DEFAULT 2,
  difficulty TEXT NOT NULL DEFAULT 'Easy',
  ingredients_json TEXT NOT NULL,
  instructions_json TEXT NOT NULL,
  is_favorite INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. Lightweight key-value preferences (diet, spice_level, etc.)
CREATE TABLE IF NOT EXISTS user_preferences (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```
