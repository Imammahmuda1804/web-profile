import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  // The vendored Moments ES modules use anonymous exports as shipped.
  { files: ["public/moments/**/*.js"], rules: { "import/no-anonymous-default-export": "off" } },
  globalIgnores(["**/.next/**", ".claude/**", "out/**", "build/**"]),
]);
