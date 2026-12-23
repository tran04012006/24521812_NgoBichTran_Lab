import {
  defineConfig
} from "@playwright/test";

export default defineConfig({
  // Only execute browser integration tests.

  testMatch: "**/tests/browser.e2e.js",

  // Run sequentially for predictable
  // browser lifecycle testing.

  workers: 1,

  use: {
    // Local application URL.

    baseURL: "http://127.0.0.1:5215",

    // Browser configuration.

    launchOptions: {
      executablePath:
        process.env.CHROMIUM_PATH,

      args: [
        "--enable-experimental-web-platform-features"
      ]
    }
  },

  // Automatically launch Vite before tests.

  webServer: {
    command:
      "npx vite --host 127.0.0.1 --port 5215 --strictPort",

    url:
      "http://127.0.0.1:5215"
  }
});
