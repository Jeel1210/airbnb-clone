import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // One-off measurement probes, not application or test source. They are
    // written to answer a single question and kept only as evidence of how a
    // documented value was derived, so they are not held to the app's rules.
    "scratchpad/**",
  ]),
]);

export default eslintConfig;
