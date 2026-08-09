"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type ServerUser = { name: string; email: string; isAdmin: boolean } | null;

export function Header({ serverUser }: { serverUser?: ServerUser }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  // SSR 时用 serverUser 避免"加载中"闪烁，hydration 后用客户端 session
  const hasServerUser = !!serverUser;
  const effectiveUser = hasServerUser ? serverUser : session?.user;
  const isLoggedIn = !!effectiveUser;
  // 注：isAdmin 仅从 SSR 传入的 serverUser 获取，客户端 session 不含 role 字段。
  // 管理员页面（admin/layout）始终传入 serverUser，普通页面由 (shop)/layout 传入。
  // 若未来出现不传 serverUser 的管理页面，需同时调整此处的回退逻辑。
  const isAdmin = hasServerUser ? serverUser!.isAdmin : false;

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo：纯文字，点击"首页"导航回首页 */}
        <span className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
          Mini Mall
        </span>

        {/* 导航链接 */}
        <nav className="flex items-center gap-4">
          <ThemeToggle />
          {isPending && !hasServerUser ? (
            <span className="text-sm text-zinc-400">加载中...</span>
          ) : isLoggedIn ? (
            <>
              <Link
                href="/"
                className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                首页
              </Link>
              {isAdmin ? (
                // 管理员：仅显示标识文字，不显示购物车和订单
                <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                  后台管理
                </span>
              ) : (
                <>
                  <Link
                    href="/cart"
                    className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
                  >
                    购物车
                  </Link>
                  <Link
                    href="/orders"
                    className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
                  >
                    我的订单
                  </Link>
                </>
              )}
              <Link
                href="/profile"
                className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                {effectiveUser.name || effectiveUser.email}
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await signOut();
                  router.refresh();
                }}
              >
                退出
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/"
                className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                首页
              </Link>
              <Link
                href="/auth/login"
                className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                登录
              </Link>
              <Link href="/auth/register">
                <Button size="sm">注册</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
