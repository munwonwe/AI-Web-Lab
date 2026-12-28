import { readContent } from "../../scripts/content.ts";
import { DatabaseSync } from "node:sqlite";
import {
  closeSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../../", import.meta.url));
export const databasePath = () =>
  resolve(root, process.env.DB_PATH || "data/attic.sqlite");

export function createPrivateFile(path: string) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  closeSync(openSync(path, "wx", 0o600));
}

export function openDatabase(path = databasePath()) {
  if (path !== ":memory:") {
    try {
      createPrivateFile(path);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
  }
  const db = new DatabaseSync(path);
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;",
  );
  return db;
}

export function transaction(db: DatabaseSync, callback: () => void) {
  db.exec("BEGIN IMMEDIATE");
  try {
    callback();
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function migrate(db: DatabaseSync) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)",
  );
  const folder = resolve(root, "database/migrations");
  const migrations = readdirSync(folder)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  for (const { version } of db
    .prepare("SELECT version FROM schema_migrations")
    .all()) {
    if (
      typeof version !== "string" ||
      (!version.startsWith("seed:") && !migrations.includes(version))
    )
      throw new Error(
        "현재 버전에서 지원하지 않는 데이터베이스 마이그레이션입니다.",
      );
  }
  for (const file of migrations) {
    transaction(db, () => {
      if (
        db.prepare("SELECT 1 FROM schema_migrations WHERE version=?").get(file)
      )
        return;
      db.exec(readFileSync(resolve(folder, file), "utf8"));
      db.prepare("INSERT INTO schema_migrations(version) VALUES (?)").run(file);
    });
  }
}

export function seed(db: DatabaseSync) {
  transaction(db, () => {
    const marker = "seed:picture-public-v1";
    const seeded = db.prepare(
      "SELECT 1 FROM schema_migrations WHERE version=?",
    );
    if (seeded.get(marker)) return;

    const { profile, settings, categories, posts } = readContent(root);
    db.prepare("INSERT OR IGNORE INTO profiles VALUES (1, ?)").run(
      JSON.stringify(profile),
    );
    db.prepare(
      "INSERT OR IGNORE INTO site_settings VALUES (1, 'rainy-attic', ?)",
    ).run(JSON.stringify(settings));
    db.prepare(
      "UPDATE site_settings SET data=json_set(data, '$.updated', ?) WHERE id=1 AND json_extract(data, '$.updated') IS NULL",
    ).run(settings.updated);

    // A legacy database has its own content and can be restored offline.
    const hasPosts = db.prepare("SELECT 1 FROM posts LIMIT 1").get();
    if (!seeded.get("seed:default-v1") && !hasPosts) {
      const addCategory = db.prepare(
        "INSERT OR IGNORE INTO categories(name) VALUES (?)",
      );
      const findCategory = db.prepare("SELECT id FROM categories WHERE name=?");
      for (const category of categories) addCategory.run(category);
      const addPost = db.prepare(
        "INSERT INTO posts(title,body,category_id,visibility,created_at,updated_at,slug,tags) VALUES (?,?,?,'public',?,?,?,?)",
      );
      for (const post of posts) {
        const category = findCategory.get(post.category);
        if (typeof category?.id !== "number")
          throw new Error("게시글 카테고리가 없습니다.");
        addPost.run(
          post.title,
          post.body,
          category.id,
          post.date,
          post.updated ?? post.date,
          post.id,
          JSON.stringify(post.tags),
        );
      }
    }
    db.prepare("INSERT INTO schema_migrations(version) VALUES (?)").run(marker);
  });
}
