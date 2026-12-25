import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 90000,
  use: { baseURL: "http://127.0.0.1:4173", hasTouch: true },
  webServer: {
    command: "npx vite preview --host 127.0.0.1 --strictPort --bypass-lock",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath: process.env.CHROME },
      },
    },
    {
      name: "webkit",
      use: {
        browserName: "webkit",
        launchOptions: { executablePath: process.env.WEBKIT },
      },
    },
  ],
});
