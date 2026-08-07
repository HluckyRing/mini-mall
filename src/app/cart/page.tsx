import Link from "next/link";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CartItemRow } from "@/components/shop/cart-item";
import { CheckoutButton } from "@/components/shop/checkout-button";

export default async function CartPage() {
  const session = await getServerSession();

  if (!session?.user?.id) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          购物车
        </h1>
        <p className="mt-4 text-zinc-500 dark:text-zinc-400">
          请先登录后查看购物车
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link href="/auth/login">
            <Button>去登录</Button>
          </Link>
        </div>
      </div>
    );
  }

  // 查询购物车商品
  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  // 计算总价
  const totalInCents = cartItems.reduce(
    (sum, item) => sum + item.product.priceInCents * item.quantity,
    0
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        购物车
      </h1>

      {cartItems.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-lg text-zinc-500 dark:text-zinc-400">
            购物车是空的
          </p>
          <Link href="/" className="mt-4 inline-block">
            <Button>去逛逛</Button>
          </Link>
        </div>
      ) : (
        <>
          {/* 商品列表 */}
          <div className="mt-6">
            {cartItems.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </div>

          {/* 底栏：总价 + 去结算 */}
          <div className="mt-6 flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900">
            <div>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                共 {cartItems.reduce((s, i) => s + i.quantity, 0)} 件
              </span>
              <span className="ml-4 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                {formatPrice(totalInCents)}
              </span>
            </div>
            <CheckoutButton />
          </div>
        </>
      )}
    </div>
  );
}
