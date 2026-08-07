import Link from "next/link";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  /** 当前已有的 searchParams（如 ?q=xxx&category=yyy） */
  searchParams: Record<string, string | undefined>;
};

export function Pagination({ currentPage, totalPages, searchParams }: PaginationProps) {
  if (totalPages <= 1) return null;

  // 构建分页链接，保留现有筛选参数
  function pageHref(page: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(page));
    return `/?${params.toString()}`;
  }

  // 生成带省略号的页码列表：1 ... 4 5 6 ... 10
  function getVisiblePages(): (number | "...")[] {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "...")[] = [1];
    if (currentPage > 3) pages.push("...");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  }

  const visiblePages = getVisiblePages();

  return (
    <nav className="flex items-center justify-center gap-1 mt-8">
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-zinc-300 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
        >
          ‹
        </Link>
      )}
      {visiblePages.map((p, i) =>
        p === "..." ? (
          <span key={`dots-${i}`} className="h-9 w-9 flex items-center justify-center text-sm text-zinc-400">
            ...
          </span>
        ) : (
          <Link
            key={p}
            href={pageHref(p)}
            className={`h-9 w-9 flex items-center justify-center rounded-lg text-sm ${
              p === currentPage
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "border border-zinc-300 hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
            }`}
          >
            {p}
          </Link>
        )
      )}
      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-zinc-300 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
        >
          ›
        </Link>
      )}
    </nav>
  );
}
