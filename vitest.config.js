import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["backend/src/tests/**/*.test.js"],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
