import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 100000,
  expect: { timeout: 20000 },
  workers: 1,
  use: {
    baseURL: process.env.TEST_ORIGIN || "http://127.0.0.1:3000",
    channel: "chrome",
    viewport: { width: 1440, height: 940 },
    reducedMotion: "reduce",
  },
});
