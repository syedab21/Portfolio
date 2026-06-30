import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// apps/web/vite.config.ts (or .js)
export default defineConfig({
  server: {
    host: "::",
    port: 5000,      // ← change from 3000 to something free
    strictPort: true, // ← add this to fail fast instead of auto-incrementing
  },
})