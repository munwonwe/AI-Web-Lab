CREATE TABLE posts_with_stable_ids (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
 title TEXT NOT NULL,
 body TEXT NOT NULL,
 visibility TEXT NOT NULL CHECK(visibility IN ('public','private','draft')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT INTO posts_with_stable_ids (id, category_id, title, body, visibility, created_at, updated_at)
 SELECT id, category_id, title, body, visibility, created_at, updated_at FROM posts;
DROP TABLE posts;
ALTER TABLE posts_with_stable_ids RENAME TO posts;
CREATE INDEX posts_visibility_date ON posts(visibility, created_at DESC, id DESC);
CREATE INDEX posts_category ON posts(category_id);
