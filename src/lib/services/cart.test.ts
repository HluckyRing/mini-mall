import { afterEach, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import type { PrismaClient } from "@prisma/client";
import { createTestDb, seedProduct, seedUser } from "../../../test/db";
import {
  addToCartForUser,
  removeItemForUser,
  updateQuantityForUser,
} from "@/lib/services/cart";

describe("购物车业务逻辑", () => {
  let db: PrismaClient;
  let cleanup: () => Promise<void>;

  beforeEach(async () => {
    const t = await createTestDb();
    db = t.db;
    cleanup = t.cleanup;
  });

  afterEach(async () => {
    await cleanup();
  });

  test("重复加购同一商品：合并为一条记录且数量累加", async () => {
    const user = await seedUser(db);
    const product = await seedProduct(db, { stock: 10 });

    await addToCartForUser(db, user.id, product.id, 2);
    await addToCartForUser(db, user.id, product.id, 3);

    const items = await db.cartItem.findMany({ where: { userId: user.id } });
    assert.equal(items.length, 1, "同一商品不应产生多条购物车记录");
    assert.equal(items[0].quantity, 5);
  });

  test("累计数量超过库存：拒绝且不改变已有数量", async () => {
    const user = await seedUser(db);
    const product = await seedProduct(db, { stock: 3 });

    await addToCartForUser(db, user.id, product.id, 2);

    // 已有 2 件，再加 2 件 → 超出库存 3
    await assert.rejects(
      () => addToCartForUser(db, user.id, product.id, 2),
      /库存不足/
    );

    const item = await db.cartItem.findFirstOrThrow({ where: { userId: user.id } });
    assert.equal(item.quantity, 2, "超限的加购不应部分生效");
  });

  test("已下架 / 缺货商品不能加购", async () => {
    const user = await seedUser(db);
    const offSale = await seedProduct(db, { stock: 5, isOnSale: false });
    const outOfStock = await seedProduct(db, { stock: 0 });

    await assert.rejects(
      () => addToCartForUser(db, user.id, offSale.id, 1),
      /已下架/
    );
    await assert.rejects(
      () => addToCartForUser(db, user.id, outOfStock.id, 1),
      /暂时缺货/
    );
    assert.equal(await db.cartItem.count({ where: { userId: user.id } }), 0);
  });

  test("更新数量：设为 0 即移除；超过库存被拒绝", async () => {
    const user = await seedUser(db);
    const product = await seedProduct(db, { stock: 5 });
    await addToCartForUser(db, user.id, product.id, 1);
    const item = await db.cartItem.findFirstOrThrow({ where: { userId: user.id } });

    await assert.rejects(
      () => updateQuantityForUser(db, user.id, item.id, 6),
      /库存不足/
    );
    assert.equal(
      (await db.cartItem.findUniqueOrThrow({ where: { id: item.id } })).quantity,
      1
    );

    await updateQuantityForUser(db, user.id, item.id, 4);
    assert.equal(
      (await db.cartItem.findUniqueOrThrow({ where: { id: item.id } })).quantity,
      4
    );

    // 数量 0 等价于移除
    await updateQuantityForUser(db, user.id, item.id, 0);
    assert.equal(await db.cartItem.count({ where: { userId: user.id } }), 0);
  });

  test("越权：不能修改或删除他人购物车项", async () => {
    const owner = await seedUser(db, "owner@example.com");
    const intruder = await seedUser(db, "intruder@example.com");
    const product = await seedProduct(db, { stock: 5 });

    await addToCartForUser(db, owner.id, product.id, 2);
    const item = await db.cartItem.findFirstOrThrow({ where: { userId: owner.id } });

    await assert.rejects(
      () => updateQuantityForUser(db, intruder.id, item.id, 1),
      /无权操作此商品/
    );
    await assert.rejects(
      () => removeItemForUser(db, intruder.id, item.id),
      /无权操作此商品/
    );

    // 他人数据必须完好无损
    const after = await db.cartItem.findUniqueOrThrow({ where: { id: item.id } });
    assert.equal(after.userId, owner.id);
    assert.equal(after.quantity, 2);
  });
});
