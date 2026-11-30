#!/usr/bin/env node
// 开发辅助：列出 dev 产物里 Server Action 的 id 与导出名映射。
//
// 用途见 CLAUDE.md「验证 Server Action（绕过 UI 直调）」：
// 浏览器自动化点不动某些按钮时（如原生 window.confirm 阻塞渲染器），
// 可用 id 走 curl 直调 Action 端点。
//
// 用法：先 `pnpm dev` 并访问一下目标页面（manifest 只含已编译路由），然后
//   node scripts/list-actions.mjs
//
// 注意：id 随编译变化，仅用于 dev 期排查，不要写死进代码或测试。

import fs from "node:fs";
import path from "node:path";

const manifestPath = path.join(
  process.cwd(),
  ".next",
  "dev",
  "server",
  "server-reference-manifest.json"
);

if (!fs.existsSync(manifestPath)) {
  console.error(
    `未找到 ${path.relative(process.cwd(), manifestPath)}。\n` +
      "请先运行 pnpm dev 并访问目标页面，让对应路由编译产出 action 清单。"
  );
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const seen = new Set();
const rows = [];

for (const entry of Object.values(manifest.node || {})) {
  for (const worker of Object.values(entry.workers || {})) {
    const moduleId = decodeURIComponent(worker.moduleId || "");
    const re = /"id":"([0-9a-f]+)","exportedName":"([^"]+)"/g;
    let m;
    while ((m = re.exec(moduleId))) {
      const [, id, name] = m;
      const key = `${name}:${id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ name, id });
    }
  }
}

if (rows.length === 0) {
  console.error("清单里没有 action，先访问一下目标页面再重试。");
  process.exit(1);
}

rows.sort((a, b) => a.name.localeCompare(b.name));
const width = Math.max(...rows.map((r) => r.name.length));
for (const r of rows) {
  console.log(`${r.name.padEnd(width)}  ${r.id}`);
}
