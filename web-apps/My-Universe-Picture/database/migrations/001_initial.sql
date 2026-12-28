CREATE TABLE users (id INTEGER PRIMARY KEY CHECK(id=1), username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL);
CREATE TABLE profiles (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE themes (id TEXT PRIMARY KEY, label TEXT NOT NULL);
INSERT INTO themes VALUES ('rainy-attic', '비 오는 다락방');
CREATE TABLE site_settings (id INTEGER PRIMARY KEY CHECK(id=1), theme_id TEXT NOT NULL REFERENCES themes(id), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE posts (
 id INTEGER PRIMARY KEY,
 category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
 title TEXT NOT NULL,
 body TEXT NOT NULL,
 visibility TEXT NOT NULL CHECK(visibility IN ('public','private','draft')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX posts_visibility_date ON posts(visibility, created_at DESC, id DESC);
CREATE INDEX posts_category ON posts(category_id);
CREATE TABLE visitor_records (
 day TEXT NOT NULL, visitor TEXT NOT NULL, PRIMARY KEY(day, visitor)
) WITHOUT ROWID;
CREATE TABLE sessions (
 token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_expiry ON sessions(expires_at);
