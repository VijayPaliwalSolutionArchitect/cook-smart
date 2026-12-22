# CookSmart — Full Database Schema & ERD (Phase 2 Cloud-Ready)

For the **LightScope MVP**, CookSmart uses a 3-table local SQLite schema ([`docs/LightScope/03_LOCAL_SQLITE_SCHEMA.md`](../LightScope/03_LOCAL_SQLITE_SCHEMA.md)). When scaling to multi-device sync (e.g., Supabase / PostgreSQL), the full relational model below applies:

```mermaid
erDiagram
    USERS ||--o{ PANTRY_ITEMS : owns
    USERS ||--o{ RECIPES : saves
    USERS ||--o{ MEAL_PLANS : schedules
    RECIPES ||--o{ RECIPE_INGREDIENTS : contains
    INGREDIENTS ||--o{ RECIPE_INGREDIENTS : referenced_in
    INGREDIENTS ||--o{ PANTRY_ITEMS : stocked_as
    RECIPES ||--o{ MEAL_PLANS : planned_for

    USERS {
        uuid id PK
        string email
        string display_name
        jsonb dietary_preferences
        timestamp created_at
    }
    INGREDIENTS {
        uuid id PK
        string name
        string category
        string default_unit
    }
    PANTRY_ITEMS {
        uuid id PK
        uuid user_id FK
        uuid ingredient_id FK
        string quantity
        date expiry_date
        timestamp updated_at
    }
    RECIPES {
        uuid id PK
        uuid user_id FK
        string title
        int cooking_time_minutes
        int servings
        string difficulty
        jsonb steps_json
        boolean is_ai_generated
        timestamp created_at
    }
    RECIPE_INGREDIENTS {
        uuid id PK
        uuid recipe_id FK
        uuid ingredient_id FK
        string quantity
    }
    MEAL_PLANS {
        uuid id PK
        uuid user_id FK
        uuid recipe_id FK
        date planned_date
        string meal_slot
    }
```
