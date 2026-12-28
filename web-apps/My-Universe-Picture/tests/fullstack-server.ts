import { createApp } from "../backend/src/app.ts";
import { passwordHash } from "../backend/src/auth.ts";
import { migrate, openDatabase, seed } from "../backend/src/database.ts";

const db = openDatabase(":memory:");
migrate(db);
seed(db);
const password = await passwordHash("browser test fixture only");
db.prepare("INSERT INTO users VALUES (1,?,?)").run("browser-owner", password);
const server = createApp(db, { staticFiles: true }).listen(5181, "127.0.0.1");
process.once("SIGTERM", () => server.close(() => db.close()));
