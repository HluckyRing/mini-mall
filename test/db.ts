import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { rmSync } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const PRISMA_DIR = path.join(process.cwd(), "prisma");

/**
 * 建一个已应用 schema 的临时 SQLite 库（不会碰 prisma/dev.db）。
 *
 * - 用 `prisma db push` 建表，DATABASE_URL 指向 prisma/ 下的随机文件名
 * - PrismaClient 通过 datasources 覆盖到同一个文件
 * - 用完调用 cleanup() 删库，避免残留
 */
export async function createTestDb() {
  const fileName = `.test-${randomUUID()}.db`;
  // 相对路径按 schema 所在目录（prisma/）解析，CLI 与 Client 保持一致
  const url = `file:./${fileName}`;
  const dbPath = path.join(PRISMA_DIR, fileName);

  // 直接跑 prisma CLI 的入口文件，避免经过 shell（Windows 下 shell:true 会触发 DEP0190）
  const prismaCli = path.join(
    process.cwd(),
    "node_modules",
    "prisma",
    "build",
    "index.js"
  );

  execFileSync(process.execPath, [prismaCli, "db", "push", "--skip-generate"], {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });

  const db = new PrismaClient({ datasources: { db: { url } } });

  return {
    db,
    async cleanup() {
      await db.$disconnect();
      for (const f of [dbPath, `${dbPath}-journal`]) {
        rmSync(f, { force: true });
      }
    },
  };
}

/** 建一个基础用户，供各用例复用 */
export async function seedUser(db: PrismaClient, email = "tester@example.com") {
  return db.user.create({
    data: {
      name: "测试用户",
      email,
      username: email,
      displayUsername: "测试用户",
    },
  });
}

/** 建一个分类 + 商品，返回商品 */
export async function seedProduct(
  db: PrismaClient,
  opts: { stock: number; priceInCents?: number; isOnSale?: boolean }
) {
  const category = await db.category.create({
    data: { name: `分类-${randomUUID().slice(0, 8)}`, slug: `cat-${randomUUID().slice(0, 8)}` },
  });
  return db.product.create({
    data: {
      name: "测试商品",
      priceInCents: opts.priceInCents ?? 10000,
      stock: opts.stock,
      isOnSale: opts.isOnSale ?? true,
      categoryId: category.id,
    },
  });
}
