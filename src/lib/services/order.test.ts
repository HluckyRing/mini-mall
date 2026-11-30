import { afterEach, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import type { PrismaClient } from "@prisma/client";
import { createTestDb, seedProduct, seedUser } from "../../../test/db";
import { cancelOrderForUser, payOrderForUser, placeOrder } from "@/lib/services/order";

describe("订单事务逻辑", () => {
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

  test("正常下单：扣减库存、清空购物车、订单项写入商品快照", async () => {
    const user = await seedUser(db);
    const product = await seedProduct(db, { stock: 5, priceInCents: 10000 });
    await db.cartItem.create({
      data: { userId: user.id, productId: product.id, quantity: 2 },
    });

    const { orderId } = await placeOrder(db, user.id);

    // 库存 5 → 3
    const after = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    assert.equal(after.stock, 3);

    // 购物车已清空
    assert.equal(await db.cartItem.count({ where: { userId: user.id } }), 0);

    // 订单金额与快照
    const order = await db.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true },
    });
    assert.equal(order.status, "PENDING");
    assert.equal(order.totalAmountInCents, 20000);
    assert.equal(order.items.length, 1);
    assert.equal(order.items[0].productName, "测试商品");
    assert.equal(order.items[0].priceInCents, 10000);
    assert.equal(order.items[0].quantity, 2);
  });

  test("库存不足：整体回滚，不扣库存、不建单、购物车保留", async () => {
    const user = await seedUser(db);
    const product = await seedProduct(db, { stock: 1 });
    await db.cartItem.create({
      data: { userId: user.id, productId: product.id, quantity: 2 },
    });

    await assert.rejects(() => placeOrder(db, user.id), /库存不足/);

    // 三项都未被改动
    const after = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    assert.equal(after.stock, 1);
    assert.equal(await db.order.count(), 0);
    const cart = await db.cartItem.findFirstOrThrow({ where: { userId: user.id } });
    assert.equal(cart.quantity, 2);
  });

  test("取消订单恢复库存；已支付订单不可取消", async () => {
    const user = await seedUser(db);
    const product = await seedProduct(db, { stock: 5 });
    await db.cartItem.create({
      data: { userId: user.id, productId: product.id, quantity: 2 },
    });

    // 下单 → 库存 3，取消 → 恢复 5
    const first = await placeOrder(db, user.id);
    await cancelOrderForUser(db, user.id, first.orderId);

    assert.equal(
      (await db.product.findUniqueOrThrow({ where: { id: product.id } })).stock,
      5
    );
    assert.equal(
      (await db.order.findUniqueOrThrow({ where: { id: first.orderId } })).status,
      "CANCELLED"
    );

    // 再下一单并支付 → 状态 PAID 后拒绝取消，库存保持不变
    await db.cartItem.create({
      data: { userId: user.id, productId: product.id, quantity: 1 },
    });
    const second = await placeOrder(db, user.id);
    await payOrderForUser(db, user.id, second.orderId);

    await assert.rejects(
      () => cancelOrderForUser(db, user.id, second.orderId),
      /只能取消待支付订单/
    );

    assert.equal(
      (await db.product.findUniqueOrThrow({ where: { id: product.id } })).stock,
      4
    );
    assert.equal(
      (await db.order.findUniqueOrThrow({ where: { id: second.orderId } })).status,
      "PAID"
    );
  });

  test("商品改价不影响历史订单金额，但影响其后新下的订单", async () => {
    const user = await seedUser(db);
    const product = await seedProduct(db, { stock: 10, priceInCents: 10000 });
    await db.cartItem.create({
      data: { userId: user.id, productId: product.id, quantity: 2 },
    });

    // 按旧价下单：100.00 × 2 = 200.00
    const first = await placeOrder(db, user.id);

    // 商品改价 100.00 → 250.00
    await db.product.update({
      where: { id: product.id },
      data: { priceInCents: 25000 },
    });

    // 历史订单的总额与快照单价都不能被改动
    const history = await db.order.findUniqueOrThrow({
      where: { id: first.orderId },
      include: { items: true },
    });
    assert.equal(history.totalAmountInCents, 20000);
    assert.equal(history.items[0].priceInCents, 10000);

    // 反向确认：改价确实生效了，新订单按新价 250.00 × 1
    await db.cartItem.create({
      data: { userId: user.id, productId: product.id, quantity: 1 },
    });
    const second = await placeOrder(db, user.id);
    const fresh = await db.order.findUniqueOrThrow({
      where: { id: second.orderId },
      include: { items: true },
    });
    assert.equal(fresh.totalAmountInCents, 25000);
    assert.equal(fresh.items[0].priceInCents, 25000);
  });
});
