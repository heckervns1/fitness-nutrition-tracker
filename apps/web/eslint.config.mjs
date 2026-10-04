import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Ghi de danh sach ignore mac dinh cua eslint-config-next.
  globalIgnores([
    // Cac thu muc eslint-config-next mac dinh bo qua:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Ban build Expo web duoc copy vao public/ khi deploy.
    "public/_expo/**",
    "public/assets/**",
  ]),
]);

export default eslintConfig;
