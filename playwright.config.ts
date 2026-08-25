import { defineConfig } from "@playwright/test";

/**
 * Fixed visual-comparison environment — see .claude/skills/visual-regression/SKILL.md.
 * Viewport 1440x900 at DPR 1, light appearance. Do not vary these: a capture taken under
 * different settings cannot be diffed against the reference baselines.
 */
export default defineConfig({
  outputDir: "./tests/visual/output/.playwright",
  /**
   * Two suites, run separately. `visual` captures the fixed-environment
   * screenshots that compare.mjs diffs; `interaction` asserts overlay
   * behaviour (Phase 4 §12) and never writes a baseline.
   */
  projects: [
    { name: "visual", testDir: "./tests/visual" },
    { name: "interaction", testDir: "./tests/interaction" },
  ],
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "light",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
