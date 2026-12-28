import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => ({
  base: "/My-Universe-Picture/",
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    host: mode === "fullstack" ? "127.0.0.1" : "0.0.0.0",
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/data/**",
        "**/backups/**",
        "**/*.{sqlite,sqlite3,db,db3}*",
      ],
    },
    proxy:
      mode === "fullstack"
        ? {
            "/My-Universe-Picture/api": {
              target: "http://127.0.0.1:4173",
              changeOrigin: false,
            },
          }
        : undefined,
  },
  preview: { port: 5174, strictPort: true },
  build: {
    outDir: mode === "fullstack" ? "dist-fullstack" : "dist",
    license: { fileName: "THIRD_PARTY_NOTICES.md" },
  },
}));
