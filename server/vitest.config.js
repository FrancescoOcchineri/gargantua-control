import { defineConfig } from "vitest/config";

process.loadEnvFile(".env.test");

export default defineConfig({
  test: {
    include: ["test/**/*.test.js"],
    globalSetup: ["./test/global-setup.js"],
    fileParallelism: false,
  },
});
