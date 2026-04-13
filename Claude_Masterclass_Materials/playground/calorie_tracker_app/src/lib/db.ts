import Database from "better-sqlite3";
import path from "path";
import { FOODS } from "./foods-data";

const DB_PATH = path.join(process.cwd(), "calorie_tracker.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  initSchema(db);
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS foods (
      id           TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      serving_size TEXT NOT NULL,
      calories     REAL NOT NULL,
      protein      REAL NOT NULL,
      carbs        REAL NOT NULL,
      fat          REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS food_log (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      food_id      TEXT NOT NULL,
      food_name    TEXT NOT NULL,
      date         TEXT NOT NULL,
      servings     REAL NOT NULL DEFAULT 1,
      calories     REAL NOT NULL,
      protein      REAL NOT NULL,
      carbs        REAL NOT NULL,
      fat          REAL NOT NULL,
      added_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_food_log_date ON food_log(date);
  `);

  // Migration: add meal column if it doesn't exist yet
  const cols = db.prepare("PRAGMA table_info(food_log)").all() as { name: string }[];
  if (!cols.some((c) => c.name === "meal")) {
    db.exec("ALTER TABLE food_log ADD COLUMN meal TEXT NOT NULL DEFAULT 'breakfast'");
  }

  // Seed foods if empty
  const count = (db.prepare("SELECT COUNT(*) as c FROM foods").get() as { c: number }).c;
  if (count === 0) {
    const insert = db.prepare(
      "INSERT OR IGNORE INTO foods (id, name, serving_size, calories, protein, carbs, fat) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    const insertMany = db.transaction(() => {
      for (const f of FOODS) {
        insert.run(f.id, f.name, f.servingSize, f.calories, f.protein, f.carbs, f.fat);
      }
    });
    insertMany();
  }
}
