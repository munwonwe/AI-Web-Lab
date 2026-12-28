import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import express, {
  type ErrorRequestHandler,
  type RequestHandler,
} from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import {
  categorySchema,
  postPatchSchema,
  postSchema,
  profileSchema,
  settingsSchema,
} from "../../shared/contracts.ts";
import { auth, cookie, cookieOptions, hashToken } from "./auth.ts";
import { root } from "./database.ts";
import { repositories } from "./repositories.ts";

class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
const positiveId = z.coerce
  .number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);
const postQuery = z.object({
  page: positiveId.max(1000000).default(1),
  category: positiveId.optional(),
  q: z.string().trim().max(100).default(""),
  sort: z.enum(["latest", "oldest"]).default("latest"),
});
const credentials = z
  .object({
    username: z.string().min(1).max(48),
    password: z.string().min(1).max(256),
  })
  .strict();
export const seoulDay = (date = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  }).format(date);

export function createApp(
  db: DatabaseSync,
  options: {
    production?: boolean;
    origin?: string;
    trustProxy?: number;
    staticFiles?: boolean;
  } = {},
) {
  const {
    production = false,
    origin,
    trustProxy,
    staticFiles = false,
  } = options;
  if (
    production &&
    (!origin ||
      new URL(origin).protocol !== "https:" ||
      new URL(origin).origin !== origin)
  ) {
    throw new Error("운영 환경에서는 HTTPS PUBLIC_ORIGIN을 지정하세요.");
  }
  const app = express();
  if (trustProxy) app.set("trust proxy", trustProxy);
  app.use(
    helmet({
      contentSecurityPolicy: false,
      strictTransportSecurity: production,
    }),
  );

  const repo = repositories(db);
  const session = auth(db, production);
  const api = express.Router();
  app.use(["/api", "/My-Universe-Picture/api"], api);
  api.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          imgSrc: ["'self'", "data:", "https:"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          upgradeInsecureRequests: production ? [] : null,
        },
      },
      strictTransportSecurity: production,
    }),
  );

  api.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  api.use((req, _res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const requestOrigin = req.get("origin");
    const hostOrigin = origin ?? `${req.protocol}://${req.get("host")}`;
    if (
      requestOrigin !== hostOrigin ||
      req.get("sec-fetch-site") === "cross-site"
    ) {
      return next(new HttpError(403, "요청 출처를 확인할 수 없습니다."));
    }
    next();
  });
  api.use(express.json({ limit: "192kb" }));
  const requireAdmin: RequestHandler = (req, _res, next) => {
    if (!session.user(req))
      return next(new HttpError(401, "관리자 로그인이 필요합니다."));
    next();
  };

  api.get("/health", (_req, res) => {
    db.prepare("SELECT 1").get();
    res.json({ ok: true });
  });
  api.get("/content", (_req, res) => res.json(repo.publicContent()));
  api.get("/profile", (_req, res) => res.json(repo.profile()));
  api.patch("/profile", requireAdmin, (req, res) => {
    const data = profileSchema.parse({
      ...repo.profile(),
      ...profileSchema.partial().parse(req.body),
    });
    repo.saveProfile(data);
    res.json(data);
  });
  api.get("/settings", (_req, res) => res.json(repo.settings()));
  api.patch("/settings", requireAdmin, (req, res) => {
    const data = settingsSchema.parse({
      ...repo.settings(),
      updated: seoulDay(),
      ...settingsSchema.omit({ updated: true }).partial().parse(req.body),
    });
    repo.saveSettings(data);
    res.json(data);
  });

  api.get("/categories", (_req, res) => res.json(repo.categories()));
  api.post("/categories", requireAdmin, (req, res) => {
    const { name } = categorySchema.parse(req.body);
    if (repo.categoryName(name))
      throw new HttpError(409, "같은 이름의 카테고리가 있습니다.");
    const inserted = repo.addCategory(name);
    res.status(201).json({ id: Number(inserted.lastInsertRowid), name });
  });
  api.patch("/categories/:id", requireAdmin, (req, res) => {
    const id = positiveId.parse(req.params.id);
    const { name } = categorySchema.parse(req.body);
    if (!repo.category(id)) throw new HttpError(404, "카테고리가 없습니다.");
    const existing = repo.categoryName(name);
    if (existing && Number(existing.id) !== id)
      throw new HttpError(409, "같은 이름의 카테고리가 있습니다.");
    repo.renameCategory(id, name);
    res.json({ id, name });
  });
  api.delete("/categories/:id", requireAdmin, (req, res) => {
    const id = positiveId.parse(req.params.id);
    if (repo.categoryInUse(id))
      throw new HttpError(409, "게시글이 포함된 카테고리입니다.");
    if (!repo.deleteCategory(id).changes)
      throw new HttpError(404, "카테고리가 없습니다.");
    res.sendStatus(204);
  });

  const listPosts =
    (admin: boolean): RequestHandler =>
    (req, res) => {
      const query = postQuery.parse(req.query);
      res.json(
        repo.posts(admin, query.page, query.q, query.category ?? 0, query.sort),
      );
    };
  const detail =
    (admin: boolean): RequestHandler =>
    (req, res) => {
      const post = repo.post(positiveId.parse(req.params.id), admin);
      if (!post) throw new HttpError(404, "게시글을 찾을 수 없습니다.");
      res.json(post);
    };
  api.get("/posts", listPosts(false));
  api.get("/posts/:id", detail(false));
  api.get("/admin/posts", requireAdmin, listPosts(true));
  api.get("/admin/posts/:id", requireAdmin, detail(true));
  api.post("/posts", requireAdmin, (req, res) => {
    const post = postSchema.parse(req.body);
    if (!repo.category(post.categoryId))
      throw new HttpError(400, "카테고리를 확인하세요.");
    const id = Number(repo.createPost(post).lastInsertRowid);
    res.status(201).json(repo.post(id, true));
  });
  api.patch("/posts/:id", requireAdmin, (req, res) => {
    const id = positiveId.parse(req.params.id);
    const previous = repo.post(id, true);
    if (!previous) throw new HttpError(404, "게시글을 찾을 수 없습니다.");
    const { title, body, categoryId, visibility, tags } = previous;
    const post = postSchema.parse({
      title,
      body,
      categoryId,
      visibility,
      tags,
      ...postPatchSchema.parse(req.body),
    });
    if (!repo.category(post.categoryId))
      throw new HttpError(400, "카테고리를 확인하세요.");
    repo.updatePost(id, post);
    res.json(repo.post(id, true));
  });
  api.delete("/posts/:id", requireAdmin, (req, res) => {
    if (!repo.deletePost(positiveId.parse(req.params.id)).changes)
      throw new HttpError(404, "게시글을 찾을 수 없습니다.");
    res.sendStatus(204);
  });

  api.get("/visitors", (_req, res) => res.json(repo.visitors(seoulDay())));
  api.post("/visits", (req, res) => {
    const previous = cookie(req, "attic_visit");
    const visitor =
      previous && /^[a-f0-9]{32}$/.test(previous)
        ? previous
        : randomBytes(16).toString("hex");
    if (visitor !== previous)
      res.cookie("attic_visit", visitor, {
        ...cookieOptions(production),
        maxAge: 365 * 86400000,
      });
    const day = seoulDay();
    repo.recordVisit(day, hashToken(day + ":" + visitor));
    res.json(repo.visitors(day));
  });
  api.get("/admin/visitors", requireAdmin, (_req, res) =>
    res.json(repo.visitorHistory()),
  );
  api.post(
    "/auth/login",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_req, res) => {
        res.status(429).json({
          error: {
            message: "로그인 시도가 너무 많습니다. 잠시 후 다시 시도하세요.",
          },
        });
      },
    }),
    async (req, res) => {
      const { username, password } = credentials.parse(req.body);
      if (!(await session.login(req, res, username, password)))
        throw new HttpError(401, "아이디 또는 비밀번호를 확인하세요.");
      res.json({ username });
    },
  );
  api.post("/auth/logout", (req, res) => {
    session.logout(req, res);
    res.sendStatus(204);
  });
  api.get("/auth/me", requireAdmin, (req, res) => res.json(session.user(req)));
  api.use((_req, _res, next) =>
    next(new HttpError(404, "API 경로를 찾을 수 없습니다.")),
  );

  if (staticFiles) {
    const dist = resolve(root, "dist-fullstack");
    app.get("/", (_req, res) => res.redirect("/My-Universe-Picture/"));
    app.use("/My-Universe-Picture", express.static(dist, { dotfiles: "deny" }));
  }
  const errors: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          message: "입력값을 확인하세요.",
          fields: error.issues.map(({ path, message }) => ({
            path,
            message,
          })),
        },
      });
      return;
    }
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: { message: error.message } });
      return;
    }
    const status = [400, 404, 413, 415].includes(error.status)
      ? error.status
      : 500;
    if (status === 500) console.error(error);
    res.status(status).json({
      error: {
        message:
          status === 500
            ? "서버 오류가 발생했습니다."
            : "요청을 처리할 수 없습니다.",
      },
    });
  };
  app.use(errors);
  return app;
}
