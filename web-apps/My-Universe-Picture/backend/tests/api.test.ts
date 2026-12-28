import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp, seoulDay } from "../src/app.ts";
import { passwordHash } from "../src/auth.ts";
import { migrate, openDatabase, seed } from "../src/database.ts";

import { restore, writeBackup } from "../../scripts/manage.ts";

const origin = "http://my-universe.test";
let db: ReturnType<typeof openDatabase>;
let app: ReturnType<typeof createApp>;
const adminPassword = "only for temporary tests";
beforeEach(async () => {
  db = openDatabase(":memory:");
  migrate(db);
  seed(db);
  db.prepare("INSERT INTO users VALUES (1,?,?)").run(
    "owner",
    await passwordHash(adminPassword),
  );
  app = createApp(db, { origin });
});
afterEach(() => db.close());
async function login() {
  const agent = request.agent(app);
  const response = await agent
    .post("/api/auth/login")
    .set("Origin", origin)
    .send({ username: "owner", password: adminPassword })
    .expect(200);
  expect(response.headers["set-cookie"][0]).toMatch(/HttpOnly; SameSite=Lax/);
  return agent;
}
describe("SQLite-backed API", () => {
  it("checks API readiness, public content and login failures", async () => {
    await request(app).get("/api/health").expect(200, { ok: true });
    await request(app).get("/api/profile").expect(200);
    await request(app)
      .get("/api/posts")
      .expect(200)
      .expect(({ body }) => expect(body.total).toBe(3));
    await request(app).get("/api/auth/me").expect(401);
    await request(app)
      .post("/api/auth/login")
      .set("Origin", origin)
      .send({ username: "owner", password: "wrong" })
      .expect(401);
  });
  it("protects mutations and private drafts, then publishes, searches and deletes", async () => {
    const input = {
      title: "테스트 기록",
      body: "저장 내용",
      categoryId: 1,
      visibility: "draft",
    };
    await request(app)
      .post("/api/posts")
      .set("Origin", origin)
      .send(input)
      .expect(401);
    const agent = await login();
    await agent
      .post("/api/posts")
      .set("Origin", "https://another.example")
      .send(input)
      .expect(403);
    await agent
      .post("/api/posts")
      .set("Origin", origin)
      .send({ ...input, title: "" })
      .expect(400);
    const { body } = await agent
      .post("/api/posts")
      .set("Origin", origin)
      .send(input)
      .expect(201);
    await request(app)
      .get("/api/posts/" + body.id)
      .expect(404);
    await agent.get("/api/admin/posts/" + body.id).expect(200);
    await agent
      .patch("/api/posts/" + body.id)
      .set("Origin", origin)
      .send({ visibility: "private" })
      .expect(200);
    await request(app)
      .get("/api/posts")
      .query({ q: "테스트" })
      .expect(200)
      .expect(({ body }) => expect(body.total).toBe(0));
    await agent
      .patch("/api/posts/" + body.id)
      .set("Origin", origin)
      .send({ visibility: "public", title: "새 제목" })
      .expect(200);
    await request(app)
      .get("/api/posts")
      .query({ q: "새 제목" })
      .expect(200)
      .expect(({ body }) => expect(body.items[0].title).toBe("새 제목"));
    await agent
      .delete("/api/posts/" + body.id)
      .set("Origin", origin)
      .expect(204);
    await request(app)
      .get("/api/posts/" + body.id)
      .expect(404);
    await agent.post("/api/auth/logout").set("Origin", origin).expect(204);
    await agent.get("/api/admin/posts").expect(401);
  });
  it("counts one visit per cookie per Seoul day and protects statistics", async () => {
    expect(seoulDay(new Date("2026-01-01T15:00:00Z"))).toBe("2026-01-02");
    const visitor = request.agent(app);
    await visitor
      .post("/api/visits")
      .set("Origin", origin)
      .expect(200, { today: 1, total: 1 });
    await visitor
      .post("/api/visits")
      .set("Origin", origin)
      .expect(200, { today: 1, total: 1 });
    await request(app).get("/api/admin/visitors").expect(401);
    const agent = await login();
    await agent
      .get("/api/admin/visitors")
      .expect(200)
      .expect(({ body }) => expect(body[0].count).toBe(1));
  });
  it("stores profile, settings and category changes, and prevents deleting a category in use", async () => {
    const agent = await login();
    await agent
      .patch("/api/profile")
      .set("Origin", origin)
      .send({ status: "새 상태" })
      .expect(200);
    await request(app)
      .get("/api/profile")
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe("새 상태"));
    await agent
      .patch("/api/settings")
      .set("Origin", origin)
      .send({ theme: "amber" })
      .expect(200);
    await request(app)
      .get("/api/settings")
      .expect(200)
      .expect(({ body }) => expect(body.theme).toBe("amber"));
    const { body } = await agent
      .post("/api/categories")
      .set("Origin", origin)
      .send({ name: "새 목록" })
      .expect(201);
    await agent
      .patch("/api/categories/" + body.id)
      .set("Origin", origin)
      .send({ name: "기술" })
      .expect(200);
    await agent
      .delete("/api/categories/" + body.id)
      .set("Origin", origin)
      .expect(204);
    const inUse = db
      .prepare("SELECT category_id AS id FROM posts LIMIT 1")
      .get();
    await agent
      .delete("/api/categories/" + inUse?.id)
      .set("Origin", origin)
      .expect(409);
  });
  it("preserves old rows during migration and does not reuse deleted post URLs", async () => {
    const existing = openDatabase(":memory:");
    try {
      const initial = new URL(
        "../../database/migrations/001_initial.sql",
        import.meta.url,
      );
      existing.exec(readFileSync(initial, "utf8"));
      existing.exec(`
        CREATE TABLE schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
        INSERT INTO schema_migrations(version) VALUES ('001_initial.sql');
        INSERT INTO categories VALUES (1,'기록');
        INSERT INTO posts(id,category_id,title,body,visibility,created_at,updated_at)
        VALUES (42,1,'이전 기록','보존할 본문','private','2025-01-01T00:00:00Z','2025-01-02T00:00:00Z');`);
      migrate(existing);
      expect(
        existing
          .prepare("SELECT id,title,visibility,updated_at FROM posts")
          .get(),
      ).toEqual({
        id: 42,
        title: "이전 기록",
        visibility: "private",
        updated_at: "2025-01-02T00:00:00Z",
      });
      existing.exec("DELETE FROM posts WHERE id=42");
      const replacement = existing
        .prepare(
          "INSERT INTO posts (category_id,title,body,visibility) VALUES (1,?,?,'public')",
        )
        .run("새 기록", "새 본문");
      expect(Number(replacement.lastInsertRowid)).toBeGreaterThan(42);
      await request(createApp(existing)).get("/api/posts/42").expect(404);
    } finally {
      existing.close();
    }
  });
  it("rejects a database migrated by an unsupported newer release", () => {
    db.prepare("INSERT INTO schema_migrations(version) VALUES (?)").run(
      "999_future.sql",
    );
    expect(() => migrate(db)).toThrow(
      "지원하지 않는 데이터베이스 마이그레이션",
    );
  });
  it("paginates and sorts filtered records in a stable order", async () => {
    const insert = db.prepare(
      "INSERT INTO posts(category_id,title,body,visibility) VALUES (1,?,?,'public')",
    );
    for (let i = 1; i <= 10; i++) insert.run("페이지 확인 " + i, "테스트");
    const { body } = await request(app)
      .get("/api/posts")
      .query({ q: "페이지 확인", category: 1, sort: "oldest", page: 2 })
      .expect(200);
    expect(body.total).toBe(10);
    expect(body.items.map((record: { title: string }) => record.title)).toEqual(
      ["페이지 확인 9", "페이지 확인 10"],
    );
  });
  it("rejects expired sessions and marks production cookies secure", async () => {
    const agent = await login();
    db.prepare("UPDATE sessions SET expires_at=?").run(Date.now() - 1000);
    await agent.get("/api/auth/me").expect(401);
    const secureApp = createApp(db, {
      production: true,
      origin: "https://attic.example",
    });
    const response = await request(secureApp)
      .post("/api/auth/login")
      .set("Origin", "https://attic.example")
      .send({ username: "owner", password: adminPassword })
      .expect(200);
    expect(response.headers["set-cookie"][0]).toContain("Secure");
  });
  it("retains records across reopen, migration and seed reruns", () => {
    const folder = mkdtempSync(join(tmpdir(), "attic-db-"));
    const path = join(folder, "test.sqlite");
    try {
      const first = openDatabase(path);
      migrate(first);
      seed(first);
      first.prepare("UPDATE posts SET title='유지할 기록' WHERE id=1").run();
      first.close();
      const second = openDatabase(path);
      try {
        migrate(second);
        seed(second);
        expect(
          second.prepare("SELECT title FROM posts WHERE id=1").get()?.title,
        ).toBe("유지할 기록");
        expect(second.prepare("SELECT count(*) AS n FROM posts").get()?.n).toBe(
          3,
        );
      } finally {
        second.close();
      }
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
  it("serves the same public content at the application path and keeps drafts out", async () => {
    const agent = await login();
    const reply = await agent
      .post("/api/posts")
      .set("Origin", origin)
      .send({
        title: "비공개 원고",
        body: "비공개",
        categoryId: 1,
        visibility: "draft",
        tags: ["초안"],
      })
      .expect(201);
    await agent
      .patch("/api/posts/" + reply.body.id)
      .set("Origin", origin)
      .send({ title: "수정한 원고" })
      .expect(200)
      .expect(({ body }) => expect(body.tags).toEqual(["초안"]));
    const { body } = await request(app)
      .get("/My-Universe-Picture/api/content")
      .expect(200);
    expect(body.posts).toHaveLength(3);
    expect(
      body.posts.some((item: { id: string }) => item.id === "welcome"),
    ).toBe(true);
    expect(JSON.stringify(body)).not.toContain("수정한 원고");
  });

  it("restores a checked copy and invalidates old sessions", async () => {
    await login();
    const folder = mkdtempSync(join(tmpdir(), "attic-backup-"));
    const snapshot = join(folder, "snapshot.sqlite");
    const target = join(folder, "restored.sqlite");
    try {
      await writeBackup(db, snapshot);
      await expect(writeBackup(db, snapshot)).rejects.toThrow("이미 있습니다");
      await expect(restore(snapshot, snapshot)).rejects.toThrow("별도 SQLite");
      await restore(snapshot, target);
      const restored = openDatabase(target);
      try {
        expect(
          restored.prepare("SELECT count(*) AS count FROM sessions").get()
            ?.count,
        ).toBe(0);
        expect(
          restored.prepare("SELECT count(*) AS count FROM posts").get()?.count,
        ).toBe(3);
        expect(
          restored.prepare("SELECT username FROM users").get()?.username,
        ).toBe("owner");
      } finally {
        restored.close();
      }
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});
