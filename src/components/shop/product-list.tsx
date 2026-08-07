import { ProductCard } from "./product-card";
import type { Product, Category } from "@prisma/client";

type ProductWithCategory = Product & { category: Category };

export function ProductList({ products }: { products: ProductWithCategory[] }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20 text-zinc-500 dark:text-zinc-400">
        暂无商品
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
