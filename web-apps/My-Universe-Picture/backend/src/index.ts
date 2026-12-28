import { createApp } from "./app.ts";
import { migrate, openDatabase, seed } from "./database.ts";

const production = process.env.NODE_ENV === "production";
const db = openDatabase();
migrate(db);
seed(db);
const port = Number(process.env.PORT || 4173);
const server = createApp(db, {
  production,
  origin: process.env.PUBLIC_ORIGIN,
  trustProxy: Number(process.env.TRUST_PROXY || 0),
  staticFiles: true,
}).listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log(`Rainy Attic · port ${port}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close(() => db.close()));
