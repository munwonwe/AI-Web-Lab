import type { DatabaseSync } from "node:sqlite";
import { profileSchema } from "../../shared/contracts.ts";
import type {
  Category,
  Post,
  PostInput,
  Profile,
  PublicContent,
  Settings,
} from "../../shared/contracts.ts";

const selectPost = `SELECT p.id, p.title, p.body, p.category_id AS categoryId, c.name AS category,
 p.visibility, p.slug, p.tags, p.created_at AS createdAt, p.updated_at AS updatedAt FROM posts p
 JOIN categories c ON c.id=p.category_id`;
const pageSize = 8;
function decodePost(row: unknown): Post {
  const post = row as Omit<Post, "tags"> & { tags: string };
  return { ...post, tags: JSON.parse(post.tags) as string[] };
}

export function repositories(db: DatabaseSync) {
  const repo = {
    profile: () => {
      const row = db.prepare("SELECT data FROM profiles WHERE id=1").get();
      const profile = JSON.parse(String(row?.data)) as Profile;
      return profileSchema
        .strip()
        .parse({
          ...profile,
          hobbies: profile.hobbies ?? "",
          avatar: /^(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif)$/i.test(
            profile.avatar,
          )
            ? profile.avatar
            : "",
        });
    },
    saveProfile: (profile: Profile) =>
      db
        .prepare("UPDATE profiles SET data=? WHERE id=1")
        .run(JSON.stringify(profile)),
    settings: (): Settings => {
      const row = db.prepare("SELECT data FROM site_settings WHERE id=1").get();
      const stored = JSON.parse(String(row?.data)) as Settings & {
        skin?: string;
      };
      return {
        title: stored.title,
        description: stored.description,
        updated: stored.updated ?? "",
        theme:
          stored.theme === "amber" || stored.skin === "amber"
            ? "amber"
            : "midnight",
        audio: "rain",
      };
    },
    saveSettings: (data: Settings) =>
      db
        .prepare("UPDATE site_settings SET data=? WHERE id=1")
        .run(JSON.stringify(data)),
    categories: () =>
      db
        .prepare("SELECT id,name FROM categories ORDER BY id")
        .all() as Category[],
    category: (id: number) =>
      db.prepare("SELECT id FROM categories WHERE id=?").get(id),
    categoryName: (name: string) =>
      db.prepare("SELECT id FROM categories WHERE name=?").get(name),
    addCategory: (name: string) =>
      db.prepare("INSERT INTO categories(name) VALUES (?)").run(name),
    renameCategory: (id: number, name: string) =>
      db.prepare("UPDATE categories SET name=? WHERE id=?").run(name, id),
    categoryInUse: (id: number) =>
      db.prepare("SELECT 1 FROM posts WHERE category_id=? LIMIT 1").get(id),
    deleteCategory: (id: number) =>
      db.prepare("DELETE FROM categories WHERE id=?").run(id),
    posts: (
      admin: boolean,
      page: number,
      search: string,
      category: number,
      order: "oldest" | "latest",
    ) => {
      const where = ` WHERE (?=1 OR p.visibility='public') AND (?=0 OR p.category_id=?)
        AND (instr(lower(p.title),lower(?))>0 OR instr(lower(p.body),lower(?))>0
             OR ?='')`;
      const args = [Number(admin), category, category, search, search, search];
      const total = Number(
        db.prepare("SELECT count(*) AS count FROM posts p" + where).get(...args)
          ?.count,
      );
      const direction = order === "oldest" ? "ASC" : "DESC";
      const items = db
        .prepare(
          selectPost +
            where +
            ` ORDER BY p.created_at ${direction}, p.id ${direction} LIMIT ? OFFSET ?`,
        )
        .all(...args, pageSize, (page - 1) * pageSize)
        .map(decodePost);
      return { items, total, page, pageSize };
    },
    post: (id: number, admin: boolean) => {
      const row = db
        .prepare(
          selectPost + " WHERE p.id=? AND (?=1 OR p.visibility='public')",
        )
        .get(id, Number(admin));
      return row && decodePost(row);
    },
    createPost: ({ title, body, categoryId, visibility, tags }: PostInput) =>
      db
        .prepare(
          "INSERT INTO posts(title,body,category_id,visibility,tags) VALUES (?,?,?,?,?)",
        )
        .run(title, body, categoryId, visibility, JSON.stringify(tags)),
    updatePost: (
      id: number,
      { title, body, categoryId, visibility, tags }: PostInput,
    ) =>
      db
        .prepare(
          "UPDATE posts SET title=?,body=?,category_id=?,visibility=?,tags=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
        )
        .run(title, body, categoryId, visibility, JSON.stringify(tags), id),
    deletePost: (id: number) =>
      db.prepare("DELETE FROM posts WHERE id=?").run(id),
    recordVisit: (day: string, visitor: string) =>
      db
        .prepare("INSERT OR IGNORE INTO visitor_records VALUES (?,?)")
        .run(day, visitor),
    visitors: (day: string) => ({
      today: Number(
        db
          .prepare("SELECT count(*) AS count FROM visitor_records WHERE day=?")
          .get(day)?.count,
      ),
      total: Number(
        db.prepare("SELECT count(*) AS count FROM visitor_records").get()
          ?.count,
      ),
    }),
    visitorHistory: () =>
      db
        .prepare(
          "SELECT day, count(*) AS count FROM visitor_records GROUP BY day ORDER BY day DESC LIMIT 30",
        )
        .all(),
  };
  return {
    ...repo,
    publicContent(): PublicContent {
      const posts = db
        .prepare(
          selectPost +
            " WHERE p.visibility='public' ORDER BY p.created_at DESC, p.slug ASC, p.id DESC",
        )
        .all()
        .map(decodePost);
      return {
        profile: repo.profile(),
        settings: repo.settings(),
        categories: repo.categories().map(({ name }) => name),
        posts: posts.map(
          ({
            id,
            slug,
            category,
            title,
            body,
            tags,
            createdAt,
            updatedAt,
          }) => ({
            id: slug ?? "~" + id,
            title,
            body,
            category,
            tags,
            date: createdAt,
            updated: updatedAt === createdAt ? undefined : updatedAt,
          }),
        ),
      };
    },
  };
}
