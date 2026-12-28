import { defineConfig } from "@playwright/test";
import base from "./playwright.config.ts";

export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: ["fullstack.spec.ts", "chat.spec.ts"],
  webServer: {
    command: "node tests/fullstack-server.ts",
    url: "http://127.0.0.1:5181/My-Universe-Picture/api/health",
    reuseExistingServer: false,
  },
});
