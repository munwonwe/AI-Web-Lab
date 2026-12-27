import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 60000,
  use: {
    baseURL: "http://localhost:4193/EnglishTown/",
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {},
  },
  webServer: {
    command: "node tests/serve.mjs",
    url: "http://localhost:4193/EnglishTown/",
    reuseExistingServer: false,
  },
});
