import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  server: {
    port: 3000,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["tests/setup.js"],
    include: ["tests/**/*.test.js"],
    globals: true,

    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{js,jsx}"],
      exclude: ["src/main.js"],
    },
  },
});
