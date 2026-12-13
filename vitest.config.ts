import { defineConfig } from "vitest/config";

// Keep discovery local even when the site is checked out inside the backend repository.
export default defineConfig({
  test: { include: ["src/**/*.test.ts", "scripts/**/*.test.ts"] }
});
