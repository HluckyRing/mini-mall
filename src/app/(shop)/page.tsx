import { prisma } from "@/lib/prisma";
import { ProductList } from "@/components/shop/product-list";
import { SearchBar } from "@/components/shop/search-bar";
import { CategoryFilter } from "@/components/shop/category-filter";
import { Pagination } from "@/components/ui/pagination";
import { Suspense } from "react";

const PAGE_SIZE = 8;

type SearchParams = Promise<{ q?: string; category?: string; page?: string }>;

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const query = params.q || "";
  const categorySlug = params.category || "";
  const currentPage = Math.max(1, parseInt(params.page || "1", 10) || 1);

  // 共享 where 条件，避免 count 和 findMany 各写一份导致漂移
  const productWhere = {
    isOnSale: true,
    ...(query && {
      name: { contains: query },
    }),
    ...(categorySlug && {
      category: { slug: categorySlug },
    }),
  };

  // 并行查询：分类列表 + 商品总数 + 当前页商品
  const [categories, totalProducts, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
    prisma.product.count({ where: productWhere }),
    prisma.product.findMany({
      where: productWhere,
      include: { category: true },
      // createdAt 同秒时按 id 升序兜底，保证排序稳定
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.ceil(totalProducts / PAGE_SIZE);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* 搜索 + 筛选区域 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>
      <div className="mt-4">
        <Suspense>
          <CategoryFilter categories={categories} />
        </Suspense>
      </div>

      {/* 结果统计 */}
      <div className="mt-6 mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        {query
          ? `搜索"${query}"：共 ${totalProducts} 件商品`
          : `共 ${totalProducts} 件商品`}
      </div>

      {/* 商品列表 */}
      <ProductList products={products} />

      {/* 分页 */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        searchParams={{ q: params.q, category: params.category }}
      />
    </div>
  );
}
