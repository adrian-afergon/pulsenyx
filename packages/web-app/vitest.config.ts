import path from "node:path";
import { defineConfig } from "vitest/config";

const srcDir = path.resolve(__dirname, "./src");

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.spec.ts"],
    alias: {
      "@": srcDir,
    },
  },
  resolve: {
    alias: {
      "@": srcDir,
    },
  },
});
