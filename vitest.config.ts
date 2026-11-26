import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // .sandcastle is a dot-directory, so it has to be named explicitly.
    include: [".sandcastle/**/*.test.ts", "src/**/*.test.ts"],
    passWithNoTests: true,
  },
});
