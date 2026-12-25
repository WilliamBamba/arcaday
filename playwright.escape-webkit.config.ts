import { defineConfig } from '@playwright/test';
import config from './playwright.config';
export default defineConfig({
  ...config,
  testMatch: '**/escape*.spec.ts',
  use: {
    ...config.use,
    browserName: 'webkit',
    launchOptions: process.env.ESCAPE_WEBKIT_EXECUTABLE ? {executablePath:process.env.ESCAPE_WEBKIT_EXECUTABLE} : {},
  },
});
