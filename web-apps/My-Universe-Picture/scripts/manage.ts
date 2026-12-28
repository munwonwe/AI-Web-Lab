import { randomUUID } from "node:crypto";
import {
  existsSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
} from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { backup, DatabaseSync } from "node:sqlite";
import {
  createPrivateFile,
  databasePath,
  migrate,
  openDatabase,
  root,
  seed,
  transaction,
} from "../backend/src/database.ts";
import { passwordHash } from "../backend/src/auth.ts";
import { repositories } from "../backend/src/repositories.ts";

async function prompt(label: string, hidden = false) {
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    throw new Error("대화형 터미널에서 실행하세요.");
  process.stdout.write(label);
  const output = hidden
    ? new Writable({
        write(_chunk, _encoding, done) {
          done();
        },
      })
    : process.stdout;
  const line = createInterface({
    input: process.stdin,
    output,
    terminal: true,
    historySize: 0,
  });
  const controller = new AbortController();
  line.once("SIGINT", () => controller.abort());
  try {
    return await line.question("", { signal: controller.signal });
  } finally {
    line.close();
    if (hidden) process.stdout.write("\n");
  }
}

function snapshotPath() {
  return resolve(
    root,
    process.env.BACKUP_DIR || "backups",
    new Date().toISOString().replace(/[:.]/g, "-") +
      "-" +
      randomUUID().slice(0, 8) +
      ".sqlite",
  );
}
export async function writeBackup(db: DatabaseSync, destination: string) {
  try {
    createPrivateFile(destination);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST")
      throw new Error("대상 파일이 이미 있습니다.");
    throw error;
  }
  try {
    await backup(db, destination);
  } catch (error) {
    rmSync(destination, { force: true });
    throw error;
  }
}

export async function restore(source: string, destination: string) {
  if (!source || !existsSync(source))
    throw new Error("복원할 별도 SQLite 파일 경로를 지정하세요.");
  const actualSource = realpathSync(source);
  const targetExists = existsSync(destination);
  const target = targetExists ? realpathSync(destination) : destination;
  const sourceStat = statSync(actualSource, { bigint: true });
  const targetStat = targetExists
    ? statSync(target, { bigint: true })
    : undefined;
  if (
    actualSource === target ||
    (sourceStat.ino !== 0n &&
      targetStat?.dev === sourceStat.dev &&
      targetStat.ino === sourceStat.ino)
  )
    throw new Error("복원할 별도 SQLite 파일 경로를 지정하세요.");
  const input = new DatabaseSync(actualSource, { readOnly: true });
  const temp = target + ".restore-" + randomUUID();
  try {
    await writeBackup(input, temp);
    const staged = new DatabaseSync(temp);
    try {
      if (
        staged.prepare("PRAGMA integrity_check").get()?.integrity_check !==
          "ok" ||
        staged.prepare("PRAGMA foreign_key_check").get()
      )
        throw new Error("백업 데이터 검사에 실패했습니다.");
      const version = staged
        .prepare("SELECT version FROM schema_migrations WHERE version=?")
        .get("001_initial.sql");
      if (!version) throw new Error("My-Universe 데이터베이스가 아닙니다.");
      migrate(staged);
      seed(staged);
      repositories(staged).publicContent();
      staged.exec("PRAGMA journal_mode=DELETE; DELETE FROM sessions;");
    } finally {
      staged.close();
    }
    if (existsSync(target)) {
      const previous = openDatabase(target);
      try {
        const saved = snapshotPath();
        await writeBackup(previous, saved);
        console.log("복원 전 백업:", saved);
        if (previous.prepare("PRAGMA wal_checkpoint(TRUNCATE)").get()?.busy)
          throw new Error(
            "데이터베이스를 사용하는 프로세스를 먼저 종료하세요.",
          );
      } finally {
        previous.close();
      }
      if (existsSync(target + "-wal") || existsSync(target + "-shm"))
        throw new Error("실행 중인 서버나 SQLite 연결을 닫으세요.");
    }
    renameSync(temp, target);
    console.log("복원 완료:", target);
  } finally {
    input.close();
    rmSync(temp, { force: true });
  }
}

async function main() {
  const [action, path] = process.argv.slice(2);
  const target = databasePath();
  if (action === "restore") {
    if (!path) throw new Error("복원할 별도 SQLite 파일 경로를 지정하세요.");
    if (
      (await prompt("서버를 모두 종료했으면 RESTORE를 입력하세요: ")) !==
      "RESTORE"
    )
      throw new Error("복원을 취소했습니다.");
    return restore(resolve(path), target);
  }
  if (action === "backup" && !existsSync(target))
    throw new Error("백업할 데이터베이스가 없습니다.");
  const db = openDatabase(target);
  try {
    switch (action) {
      case "migrate":
        migrate(db);
        break;
      case "seed":
        migrate(db);
        seed(db);
        break;
      case "backup": {
        const destination = path ? resolve(path) : snapshotPath();
        await writeBackup(db, destination);
        console.log("백업:", destination);
        break;
      }
      case "admin": {
        migrate(db);
        if (db.prepare("SELECT id FROM users WHERE id=1").get())
          throw new Error("관리자가 이미 존재합니다.");
        const username = (await prompt("관리자 아이디: ")).trim();
        if (!/^[\p{L}\p{N}_.-]{2,48}$/u.test(username))
          throw new Error(
            "아이디는 문자, 숫자, _, -, . 중 2–48자로 입력하세요.",
          );
        const password = await prompt("비밀번호 (12자 이상): ", true);
        if (
          password.length < 12 ||
          password.length > 256 ||
          password !== (await prompt("비밀번호 다시 입력: ", true))
        )
          throw new Error("비밀번호 길이 또는 확인값이 올바르지 않습니다.");
        const hash = await passwordHash(password);
        transaction(db, () => {
          db.prepare("INSERT INTO users VALUES (1,?,?)").run(username, hash);
        });
        console.log("관리자를 생성했습니다.");
        break;
      }
      default:
        throw new Error("지원하지 않는 관리 명령입니다.");
    }
  } finally {
    db.close();
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
