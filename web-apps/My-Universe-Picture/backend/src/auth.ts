import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { Request, Response } from "express";
import type { DatabaseSync } from "node:sqlite";

const derive = promisify(scrypt);
export const sessionAge = 8 * 60 * 60 * 1000;
export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function passwordHash(
  password: string,
  salt = randomBytes(16).toString("hex"),
) {
  const hash = (await derive(password, salt, 64)) as Buffer;
  return salt + ":" + hash.toString("hex");
}
export async function matchesPassword(password: string, stored?: string) {
  const computed = await passwordHash(
    password,
    stored?.split(":")[0] ?? "a27ad1af9714673884b36c384de2e0db",
  );
  return Boolean(
    stored &&
    stored.length === computed.length &&
    timingSafeEqual(Buffer.from(computed), Buffer.from(stored)),
  );
}
export function cookie(req: Request, name: string) {
  return (req.get("cookie") ?? "")
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(name + "="))
    ?.slice(name.length + 1);
}
export const cookieOptions = (production: boolean) => ({
  httpOnly: true,
  secure: production,
  sameSite: "lax" as const,
  path: "/",
});
export function auth(db: DatabaseSync, production: boolean) {
  return {
    user(req: Request) {
      const token = cookie(req, "attic_session");
      if (!token || !/^[a-f0-9]{64}$/.test(token)) return undefined;
      return db
        .prepare(
          "SELECT users.username FROM sessions JOIN users ON users.id=sessions.user_id WHERE token_hash=? AND expires_at>?",
        )
        .get(hashToken(token), Date.now()) as { username: string } | undefined;
    },
    async login(
      req: Request,
      res: Response,
      username: string,
      password: string,
    ) {
      const user = db
        .prepare("SELECT id,password_hash FROM users WHERE username=?")
        .get(username) as { id: number; password_hash: string } | undefined;
      if (!(await matchesPassword(password, user?.password_hash)) || !user)
        return false;
      const token = randomBytes(32).toString("hex");
      const old = cookie(req, "attic_session");
      db.prepare(
        "DELETE FROM sessions WHERE expires_at<=? OR token_hash=?",
      ).run(Date.now(), old ? hashToken(old) : "");
      db.prepare("INSERT INTO sessions VALUES (?,?,?)").run(
        hashToken(token),
        user.id,
        Date.now() + sessionAge,
      );
      res.cookie("attic_session", token, {
        ...cookieOptions(production),
        maxAge: sessionAge,
      });
      return true;
    },
    logout(req: Request, res: Response) {
      const token = cookie(req, "attic_session");
      if (token)
        db.prepare("DELETE FROM sessions WHERE token_hash=?").run(
          hashToken(token),
        );
      res.clearCookie("attic_session", cookieOptions(production));
    },
  };
}
