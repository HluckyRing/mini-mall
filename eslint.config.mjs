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
    // AI 编码工具的本地配置与技能框架（不入 git，也不属于项目源码）
    ".claude/**",
    ".agents/**",
    ".codex/**",
    ".cursor/**",
    ".dsh-memory/**",
  ]),
]);

export default eslintConfig;
