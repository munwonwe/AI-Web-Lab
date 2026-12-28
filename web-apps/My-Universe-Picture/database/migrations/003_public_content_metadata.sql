ALTER TABLE posts ADD COLUMN slug TEXT;
ALTER TABLE posts ADD COLUMN tags TEXT NOT NULL DEFAULT '[]'
 CHECK(json_valid(tags) AND json_type(tags)='array');
CREATE UNIQUE INDEX posts_slug ON posts(slug) WHERE slug IS NOT NULL;
