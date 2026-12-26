import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // some tests sail or ride hundreds of trips: a busy machine may take its time over them
  test: { include: ["tests/**/*.test.ts"], environment: "node", testTimeout: 20000 },
});
